import prisma from '../../../lib/prisma';
import { BotFlow, BotStep, BotSessionData } from '../types/bot.types';
import nlpService from '../../nlp/services/nlp.service';
import userService from '../../user/services/user.service';
import professionalService from '../../professional/services/professional.service';
import requestService from '../../request/services/request.service';
import feedbackService from '../../feedback/services/feedback.service';

class BotService {
    // Almacenamiento temporal de audios en memoria (no persistente)
    // Map<requestId, audioDataUrl>
    private mockAudios: Record<string, string> = {};

    async processMessage(phone: string, text: string, role: 'USER' | 'PROFESSIONAL'): Promise<string> {
        let session = await prisma.botSession.findUnique({ where: { phone } });

        if (!session) {
            session = await prisma.botSession.create({
                data: { phone, role, flow: BotFlow.IDLE, step: BotStep.NONE, data: '{}' }
            });
        }

        const data: BotSessionData = JSON.parse(session.data || '{}');
        const normalizedText = text.trim();
        const lower = normalizedText.toLowerCase();

        // --- COMANDOS ADMIN SIMULADOR ---
        if (lower === 'admin:aprobar' && role === 'PROFESSIONAL') {
            await prisma.professional.update({ where: { phone }, data: { status: 'activo' } });

            // Actualizamos sesión para evitar mensaje redundante de bienvenida y permitir polling de pedidos inmediato
            data['notifiedActivation'] = true;
            data['lastKnownProStatus'] = 'activo';
            await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, data);

            return "SISTEMA: Cuenta activada. Ya puedes recibir pedidos. 🚀";
        }

        if (lower === 'admin:pagar' && role === 'PROFESSIONAL') {
            const pro = await prisma.professional.findUnique({ where: { phone } });
            if (pro) {
                await prisma.membership.create({
                    data: {
                        professionalId: pro.id,
                        status: 'activa',
                        startedAt: new Date(),
                        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
                    }
                });
                return "SISTEMA: Membresía Premium activada por 30 días.";
            }
        }

        if (lower === 'admin:finalizar' && role === 'USER') {
            const user = await prisma.user.findUnique({ where: { phone } });
            if (user) {
                const req = await prisma.request.findFirst({
                    where: { userId: user.id, status: 'aceptado' },
                    orderBy: { createdAt: 'desc' }
                });
                if (req) {
                    await prisma.request.update({
                        where: { id: req.id },
                        data: { status: 'finalizado' }
                    });
                    return "SISTEMA: El pedido ha sido marcado como FINALIZADO. En breve recibirás la encuesta de satisfacción.";
                }
            }
        }

        // --- COMANDOS MÁQUINA DE ESTADOS / GLOBAL ---
        if (session.flow === BotFlow.IDLE) {
            if (['hola', 'buenas', 'hi', 'start'].includes(lower)) {
                if (role === 'USER') {
                    const user = await userService.getUserByPhone(phone).catch(() => null);
                    if (user) {
                        // Si el usuario ya existe y saluda
                        await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_DESCRIPTION, data);
                        return `Hola ${user.firstName || ''}. Un gusto verte de nuevo. ¿Qué profesional estás buscando hoy?`;
                    } else {
                        // Si es nuevo (Registro Invisible)
                        await this.updateSession(phone, BotFlow.REGISTER_USER, BotStep.ASK_NAME, data);
                        return "¡Hola! Soy NORA. Antes de empezar, ¿me podrías decir tu nombre y apellido?";
                    }
                } else {
                    const pro = await prisma.professional.findUnique({ where: { phone } });
                    if (pro) {
                        if (pro.status === 'pendiente') return "Tu cuenta está siendo analizada. Te avisaremos pronto.";
                        return `Hola ${pro.firstName}, tu cuenta está activa. Escribe "Hola" si necesitas ver opciones.`;
                    } else {
                        await this.updateSession(phone, BotFlow.REGISTER_PROFESSIONAL, BotStep.ASK_NAME_PRO, data);
                        return "¡Bienvenido colega! Veo que no estás registrado. ¿Cuál es tu nombre completo?";
                    }
                }
            }
        }

        // --- FLUJO PROFESIONAL: ACEPTAR PEDIDO ---
        if (role === 'PROFESSIONAL' && lower === 'aceptar') {
            const pendingRequestId = data['pendingAcceptRequestId'];
            if (pendingRequestId) {
                const isPremium = await professionalService.hasActiveMembership(phone);
                const pro = await prisma.professional.findUnique({ where: { phone } });
                const request = await prisma.request.findUnique({
                    where: { id: pendingRequestId },
                    include: { user: true }
                });

                if (request && pro) {
                    // Actualizar estado del pedido
                    await prisma.request.update({
                        where: { id: pendingRequestId },
                        data: { status: 'aceptado' }
                    });

                    // Registrar evento de aceptación
                    await prisma.requestEvent.create({
                        data: {
                            requestId: pendingRequestId,
                            professionalId: pro.id,
                            eventType: 'aceptado'
                        }
                    });

                    delete data['pendingAcceptRequestId'];
                    await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, data);

                    if (isPremium) {
                        return `¡Genial! Has aceptado el trabajo. El cliente ha sido notificado.\n\n👤 **Datos del Cliente:**\nNombre: ${request.user.firstName || 'Usuario'}\nTeléfono: ${request.user.phone}\n\nContáctalo para coordinar la visita.`;
                    } else {
                        return `¡Genial! Has aceptado el trabajo. Tus datos han sido enviados al cliente y él te contactará a la brevedad.\n\n💡 *Tip: Con una membresía Premium podrías ver los datos del cliente ahora mismo y llamarlo tú.*`;
                    }
                }
            }
        }

        // --- FLUJO PROFESIONAL: RECHAZAR PEDIDO ---
        if (role === 'PROFESSIONAL' && (lower === 'rechazar' || lower === 'no' || lower === 'no aceptar')) {
            const pendingRequestId = data['pendingAcceptRequestId'];
            if (pendingRequestId) {
                const pro = await prisma.professional.findUnique({ where: { phone } });
                const request = await prisma.request.findUnique({
                    where: { id: pendingRequestId },
                    include: { category: true, location: true }
                });

                if (request && pro) {
                    // Registrar evento de rechazo
                    await prisma.requestEvent.create({
                        data: {
                            requestId: pendingRequestId,
                            professionalId: pro.id,
                            eventType: 'rechazado'
                        }
                    });

                    // Buscar otro profesional disponible
                    const newPro = await requestService.findAndAssignProfessional(
                        request.id,
                        request.categoryId,
                        request.locationId,
                        [pro.id, ...(data['rejectedPros'] || [])] // Excluir este pro y los anteriores
                    );

                    delete data['pendingAcceptRequestId'];

                    if (newPro) {
                        // Guardar lista de pros que rechazaron para no volver a asignarles
                        data['rejectedPros'] = [...(data['rejectedPros'] || []), pro.id];
                    }

                    await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, data);

                    return `Entendido, has rechazado el pedido. 👍\n\nGracias por avisarnos.`;
                }
            }
        }

        // --- MÁQUINA DE ESTADOS (HANDLERS) ---
        switch (session.flow) {
            case BotFlow.REGISTER_USER:
                return this.handleRegisterUser(phone, normalizedText, session.step as BotStep, data);
            case BotFlow.REGISTER_PROFESSIONAL:
                return this.handleRegisterProfessional(phone, normalizedText, session.step as BotStep, data);
            case BotFlow.NEW_REQUEST:
                return this.handleNewRequest(phone, normalizedText, session.step as BotStep, data);
            case BotFlow.FEEDBACK:
                return this.handleFeedback(phone, normalizedText, session.step as BotStep, data);
        }

        return "No entendí eso. Escribe 'Hola' para ver opciones.";
    }

    private async handleRegisterUser(phone: string, text: string, step: BotStep, data: BotSessionData): Promise<string> {
        if (step === BotStep.ASK_NAME) {
            data.tempName = text;
            await this.updateSession(phone, BotFlow.REGISTER_USER, BotStep.ASK_ZONE, data);
            return `Un gusto ${text}. ¿Por qué zona sería el trabajo? (Ej: Capital, Godoy Cruz)`;
        }
        if (step === BotStep.ASK_ZONE) {
            const matches = await nlpService.matchLocations(text);
            if (matches.length === 0) return "No reconocí esa zona. Prueba con: Capital, Guaymallen, etc.";

            // Creamos el usuario pero NO se lo decimos explícitamente
            await userService.registerUser({ phone, firstName: data.tempName });

            await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_DESCRIPTION, {
                tempLocations: matches.map(m => m.id),
                tempLocationNames: matches.map(m => m.name)
            });
            return `Perfecto, anotado **${matches[0].name}**. ¿Qué profesional estás buscando? (Ej: Plomero, Gasista, Electricista)`;
        }
        return "Error.";
    }

    private async handleRegisterProfessional(phone: string, text: string, step: BotStep, data: BotSessionData): Promise<string> {
        if (step === BotStep.ASK_NAME_PRO) {
            data.tempName = text;
            await this.updateSession(phone, BotFlow.REGISTER_PROFESSIONAL, BotStep.ASK_PROFESSION, data);
            return `Un gusto ${text}. ¿Cuál es tu oficio principal?`;
        }
        if (step === BotStep.ASK_PROFESSION) {
            const match = await nlpService.matchCategory(text);
            if (!match) return "No reconocí ese oficio. ¿Podrías ser más específico?";
            data.tempCategory = match.id;
            await this.updateSession(phone, BotFlow.REGISTER_PROFESSIONAL, BotStep.ASK_ZONES_PRO, data);
            return `Ah, **${match.name}**. Perfecto. ¿En qué zonas trabajas? (Separa con comas o "y")`;
        }
        if (step === BotStep.ASK_ZONES_PRO) {
            const matches = await nlpService.matchLocations(text);
            if (matches.length === 0) return "No reconocí las zonas.";
            data.tempLocations = matches.map(m => m.id);
            await this.updateSession(phone, BotFlow.REGISTER_PROFESSIONAL, BotStep.ASK_AVAILABILITY, data);
            return `Anotado: **${matches.map(m => m.name).join(', ')}**. ¿Cuál es tu disponibilidad?`;
        }
        if (step === BotStep.ASK_AVAILABILITY) {
            const parts = (data.tempName || '').split(' ');
            await professionalService.registerProfessional({
                phone, firstName: parts[0], lastName: parts.slice(1).join(' ') || '.',
                categoryId: data.tempCategory!, locationIds: data.tempLocations!
            });
            await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, { lastKnownProStatus: 'pendiente' });
            return "Perfecto, NORA analizará tu información y en breve te informará cuando tu cuenta esté activa.";
        }
        return "Error.";
    }

    private async handleNewRequest(phone: string, text: string, step: BotStep, data: BotSessionData): Promise<string> {
        // PASO 1: Inicio / Captura de Rubro y Ubicación
        if (step === BotStep.ASK_DESCRIPTION || step === BotStep.NONE) {
            const catMatch = await nlpService.matchCategory(text);

            if (!catMatch && step !== BotStep.NONE) return "No logré entender el rubro. Intenta con: 'Busco plomero'.";

            data.tempCategory = catMatch?.id || data.tempCategory;
            // NO guardamos description todavía, "text" es solo el comando inicial (ej: "necesito plomero")

            // Detectar ubicación
            const locs = await nlpService.matchLocations(text);
            if (locs.length > 0) {
                data.tempLocations = locs.map(l => l.id);
                data.tempLocationNames = locs.map(l => l.name);
            }

            // ¿Falta ubicación?
            const hasLocation = (data.tempLocations && data.tempLocations.length > 0);
            if (!hasLocation) {
                await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_ZONE, data);
                return `Entendido, buscas **${catMatch?.name || 'un profesional'}**. ¿Para qué zona sería el trabajo? (Ej: Godoy Cruz, Luján)`;
            }

            // Ubicación lista. Ahora pedimos DETALLES DEL PROBLEMA (Obligatorio)
            await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_PROBLEM_DETAILS, data);
            const zonaName = data.tempLocationNames ? data.tempLocationNames[0] : 'tu zona';
            return `Entendido, buscas **${catMatch?.name || 'un servicio'}** en **${zonaName}**. \n\n🛠️ **¿Podrías contarme brevemente cuál es el problema o qué trabajo necesitas realizar?**`;
        }

        // PASO 1.5: Capturar Zona (sólo si faltaba)
        if (step === BotStep.ASK_ZONE) {
            const locs = await nlpService.matchLocations(text);
            if (locs.length === 0) return "No reconocí esa zona. ¿Podrías repetirla?";

            data.tempLocations = locs.map(l => l.id);
            data.tempLocationNames = locs.map(l => l.name);

            // Ya tenemos zona, pedimos DETALLES
            await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_PROBLEM_DETAILS, data);
            return `Perfecto, anotado **${locs[0].name}**. \n\n🛠️ **¿Podrías contarme brevemente cuál es el problema o qué trabajo necesitas realizar?**`;
        }

        // PASO 2: Capturar DETALLES DEL PROBLEMA
        if (step === BotStep.ASK_PROBLEM_DETAILS) {
            data.tempDescription = text; // ESTA es la descripción real

            // Ahora sí, ofrecemos fotos
            await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_IMAGES, data);
            return `Entendido. Para que el profesional entienda mejor el trabajo, ¿querés subir fotos? (Es opcional, máximo 3).\n\n📸 *Si no querés subir fotos, escribe "No" para finalizar.*`;
        }

        // PASO 3: Capturar Imágenes
        if (step === BotStep.ASK_IMAGES) {
            const lower = text.toLowerCase();

            // Inicializar array de fotos si no existe
            if (!data.tempImages) data.tempImages = [];

            // Si el usuario dice "no", "listo", o ya tiene 3 fotos -> FIN
            if (['no', 'listo', 'ninguna', 'fin'].includes(lower)) {
                return this.finalizeRequest(phone, data);
            }

            // Detectar si es audio (formato: [audio] data:audio/...)
            if (text.startsWith('[audio]')) {
                const audioUrl = text.replace('[audio]', '').trim();
                data.tempAudio = audioUrl; // Guardar temporalmente en sesión
                // Finalizar inmediatamente al recibir audio (simplificación MVP)
                return this.finalizeRequest(phone, data);
            }

            // Extraer URL de la foto del mensaje (formato: [imagen] URL)
            let photoUrl = text;
            const imgMatch = text.match(/\[imagen\]\s*(.+)/i);
            if (imgMatch) {
                photoUrl = imgMatch[1].trim();
            }

            data.tempImages.push(photoUrl);

            // Si ya tiene 3 fotos, marcar como completo y finalizar
            if (data.tempImages.length >= 3) {
                // Finalizar automáticamente
                const result = await this.finalizeRequest(phone, data);
                return `✅ Foto 3/3 recibida. ¡Perfecto!\n\n${result}`;
            }

            await this.updateSession(phone, BotFlow.NEW_REQUEST, BotStep.ASK_IMAGES, data);
            return `✅ Foto ${data.tempImages.length}/3 recibida. ¿Alguna más? (Escribe "No" para finalizar).`;
        }

        return "";
    }

    private async finalizeRequest(phone: string, data: BotSessionData): Promise<string> {
        const catId = data.tempCategory!;
        const locId = data.tempLocations![0]; // Usamos la primera detectada
        const desc = data.tempDescription!;
        const photos = data.tempImages || [];
        const locName = data.tempLocationNames ? data.tempLocationNames[0] : 'tu zona';

        const ephemeralAudio = data.tempAudio; // Recuperar audio temporal

        const request = await requestService.createRequest({
            description: desc,
            categoryId: catId,
            locationId: locId,
            locationSource: 'bot_inferred',
            photos: photos
        }, phone);

        // Limpiar datos temporales de pedido en sesión (pero mantenemos ubicación x si acaso)
        // delete data.tempCategory; 
        delete data.tempDescription;
        delete data.tempImages;
        delete data.tempAudio;

        // Guardar el professionalId inicial para detectar reasignaciones
        if (request.professionalId) {
            data['lastKnownProfessionalId'] = request.professionalId;
            data['lastKnownStatus'] = 'asignado';

            // Guardar audio en memoria si existe
            if (ephemeralAudio) {
                this.mockAudios[request.id] = ephemeralAudio;
            }
        }

        await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, data);

        if (request.status === 'asignado' && request.professionalId) {
            const hasPhotos = photos && photos.length > 0;
            const hasAudio = !!ephemeralAudio;

            let extraMsg = '';
            if (hasPhotos) extraMsg += ' y fotos';
            if (hasAudio) extraMsg += ' y un audio';

            return `¡Excelente! Ya encontré a un profesional disponible en **${locName}**. 👌\nLe envié tu pedido${extraMsg}. Te avisaremos cuando acepte.`;
        } else {
            return `Entendido. Buscando profesionales en **${locName}**. ⏳\nTe avisaremos apenas alguno acepte tu pedido.`;
        }
    }

    private async handleFeedback(phone: string, text: string, step: BotStep, data: BotSessionData): Promise<string> {
        const lower = text.toLowerCase().trim();
        const isYes = ['si', 'sí', 'yes', 's', '1', 'ok', 'dale'].includes(lower);
        const isNo = ['no', 'n', '0', 'nop', 'nope'].includes(lower);

        if (step === BotStep.ASK_WORK_COMPLETED) {
            if (!isYes && !isNo) {
                return '👆 Por favor, responde **"Sí"** o **"No"**.';
            }

            data['feedbackWorkCompleted'] = isYes;

            // CRÍTICO: Si el trabajo NO se hizo, registramos el incumplimiento INMEDIATAMENTE.
            // No esperamos a la segunda pregunta, porque el usuario podría abandonar.
            if (!isYes) {
                const requestId = data['feedbackRequestId'];
                if (requestId) {
                    await requestService.updateRequestStatus(requestId, { status: 'no_cumplido' });
                }
            }

            await this.updateSession(phone, BotFlow.FEEDBACK, BotStep.ASK_RECOMMEND, data);
            return `Entendido. \n\n**¿Volverías a llamar a este profesional si lo necesitás de nuevo?**\n\n👍 **"Sí"** o 👎 **"No"**`;
        }

        if (step === BotStep.ASK_RECOMMEND) {
            if (!isYes && !isNo) {
                return '👆 Por favor, responde **"Sí"** o **"No"**.';
            }

            const requestId = data['feedbackRequestId'];
            const workCompleted = data['feedbackWorkCompleted'] === true;
            const recommended = isYes;

            // Guardar feedback via Service para ejecutar reglas de negocio (actualizar Request status)
            await feedbackService.submitFeedback({
                requestId,
                workCompleted,
                recommended,
                comment: isYes ? 'Feedback positivo via Bot' : 'Feedback negativo via Bot'
            });

            // Limpiar datos de feedback
            delete data['feedbackRequestId'];
            delete data['feedbackWorkCompleted'];
            await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, data);

            return `🙌 ¡Gracias por tu feedback!\n\nTu opinión nos ayuda a mejorar NORA y a destacar a los mejores profesionales.\n\n¿Necesitas algo más? Escribe **"Hola"** para un nuevo pedido.`;
        }

        return "Error en el flujo de feedback.";
    }

    private async updateSession(phone: string, flow: BotFlow, step: BotStep, data: any) {
        await prisma.botSession.update({
            where: { phone },
            data: { flow, step, data: JSON.stringify(data) }
        });
    }

    async checkUpdates(phone: string): Promise<string | null> {
        const session = await prisma.botSession.findUnique({ where: { phone } });

        if (!session) return null;

        const data: BotSessionData = JSON.parse(session.data || '{}');

        // --- LÓGICA PROFESIONAL ---
        if (session.role === 'PROFESSIONAL') {
            const pro = await prisma.professional.findUnique({ where: { phone }, include: { category: true } });
            if (!pro) return null;

            // 1. Notificar ACTIVACIÓN
            if (pro.status === 'activo' && data['notifiedActivation'] !== true) {
                data['notifiedActivation'] = true;
                data['lastKnownProStatus'] = 'activo';
                await this.updateSession(phone, session.flow as BotFlow, session.step as BotStep, data);
                return "Listo 👍\nYa sos parte de NORA.\nCuando haya pedidos compatibles con tu oficio y zona, te vamos a avisar.";
            }

            // 2. Notificar ASIGNACIÓN
            if (pro.status === 'activo') {
                const assignment = await prisma.request.findFirst({
                    where: {
                        status: 'asignado',
                        professionalId: pro.id,
                        id: { not: data['lastNotifiedAssignmentId'] || '' }
                    },
                    orderBy: { createdAt: 'desc' }
                });


                if (assignment) {
                    data['lastNotifiedAssignmentId'] = assignment.id;
                    data['pendingAcceptRequestId'] = assignment.id;
                    await this.updateSession(phone, BotFlow.IDLE, BotStep.NONE, data);

                    const hasPhotos = assignment.photos && assignment.photos.length > 0;

                    // Recuperar audio de memoria
                    const ephemeralAudio = this.mockAudios[assignment.id];
                    const hasAudio = !!ephemeralAudio;

                    let mediaText = '';
                    if (hasPhotos) {
                        // Incluir cada foto como línea separada con formato [imagen] para preview
                        const photosList = (assignment.photos as string[]).map((url: string, i: number) =>
                            `[imagen] ${url}`
                        ).join('\n');
                        mediaText += `\n\n📸 **${assignment.photos.length} Foto(s):**\n${photosList}`;
                    }

                    if (hasAudio) {
                        mediaText += `\n\n🎤 **Mensaje de Audio:**\n[audio] ${ephemeralAudio}`;
                    }

                    return `🔔 **NUEVO PEDIDO ASIGNADO**\n\n📋 **Categoría:** ${pro.category.name}\n📝 **Descripción:** "${assignment.description}"${mediaText}\n\n✅ Escribe **"Aceptar"** para tomar el trabajo.\n❌ Escribe **"Rechazar"** si no puedes tomarlo.`;
                }
            }
        }

        // --- LÓGICA USUARIO ---
        if (session.role === 'USER') {
            const user = await prisma.user.findUnique({ where: { phone } });
            if (!user) return null;

            const myRequest = await prisma.request.findFirst({
                where: { userId: user.id },
                orderBy: { createdAt: 'desc' },
                include: { professional: true }
            });

            if (myRequest) {
                // DEBUG: Ver valores actuales
                console.log('[checkUpdates USER] myRequest.professionalId:', myRequest.professionalId);
                console.log('[checkUpdates USER] lastKnownProfessionalId:', data['lastKnownProfessionalId']);
                console.log('[checkUpdates USER] myRequest.status:', myRequest.status);

                // Notificar REASIGNACIÓN (cuando un pro rechazó y se asignó otro)
                const lastProId = data['lastKnownProfessionalId'];
                if (myRequest.status === 'asignado' && lastProId && myRequest.professionalId && lastProId !== myRequest.professionalId) {
                    console.log('[checkUpdates USER] ¡REASIGNACIÓN DETECTADA!');
                    data['lastKnownProfessionalId'] = myRequest.professionalId;
                    await this.updateSession(phone, session.flow as BotFlow, session.step as BotStep, data);
                    return `🔄 Estoy buscando otra opción para tu pedido.\n\n¡Ya encontré otro profesional disponible! En breve te aviso cuando confirme. 👍`;
                }

                // Notificar SIN PROFESIONALES DISPONIBLES
                if (myRequest.status === 'sin_respuesta' && data['lastKnownStatus'] === 'asignado') {
                    data['lastKnownStatus'] = 'sin_respuesta';
                    data['lastKnownProfessionalId'] = null;
                    await this.updateSession(phone, session.flow as BotFlow, session.step as BotStep, data);
                    return `🔄 Estamos buscando otra opción para tu pedido.\n\nEn este momento no hay profesionales disponibles en tu zona. Te avisaremos en cuanto encontremos uno. 🙏`;
                }

                // Guardar professionalId actual para detectar futuros cambios
                if (myRequest.professionalId && !data['lastKnownProfessionalId']) {
                    console.log('[checkUpdates USER] Guardando professionalId inicial:', myRequest.professionalId);
                    data['lastKnownProfessionalId'] = myRequest.professionalId;
                    await this.updateSession(phone, session.flow as BotFlow, session.step as BotStep, data);
                }

                // Notificar ACEPTACIÓN
                if (myRequest.status === 'aceptado' && data['lastKnownStatus'] === 'asignado') {
                    data['lastKnownStatus'] = 'aceptado';
                    await this.updateSession(phone, session.flow as BotFlow, session.step as BotStep, data);

                    // Verificar si el pro tiene membresía activa para mostrar sus datos
                    const proPhone = myRequest.professional?.phone || '';
                    const isPremium = await professionalService.hasActiveMembership(proPhone);

                    if (isPremium) {
                        // Pro Premium: El pro tiene los datos del usuario y lo va a contactar
                        return `✅ ¡Buenas noticias! **${myRequest.professional?.firstName}** ha aceptado tu pedido.\n\n📞 **Contacto del Profesional:**\nTeléfono: ${myRequest.professional?.phone}\n\nÉl ya tiene tus datos y te contactará pronto. 📲`;
                    } else {
                        // Pro Free: El pro NO tiene los datos del usuario, solo el usuario tiene los del pro
                        return `✅ ¡Buenas noticias! **${myRequest.professional?.firstName}** ha aceptado tu pedido.\n\n📞 **Contacto del Profesional:**\nTeléfono: ${myRequest.professional?.phone}\n\n¡Puedes contactarlo directamente!`;
                    }
                }

                // Notificar FINALIZACIÓN e iniciar FEEDBACK
                if (myRequest.status === 'finalizado' && data['lastKnownStatus'] === 'aceptado') {
                    data['lastKnownStatus'] = 'finalizado';
                    data['feedbackRequestId'] = myRequest.id;
                    await this.updateSession(phone, BotFlow.FEEDBACK, BotStep.ASK_WORK_COMPLETED, data);
                    return `🎉 ¡El trabajo ha sido marcado como finalizado!\n\n**¿El trabajo se realizó correctamente?**\n\n👍 Escribe **"Sí"** o 👎 **"No"**`;
                }

                // Guardar status
                if (myRequest.status !== data['lastKnownStatus']) {
                    data['lastKnownStatus'] = myRequest.status;
                    await this.updateSession(phone, session.flow as BotFlow, session.step as BotStep, data);
                }
            }
        }
        return null;
    }
}

export default new BotService();
