import feedbackRepository from '../repositories/feedback.repository';
import { CreateFeedbackDTO } from '../types/feedback.types';

export class FeedbackService {
    async submitFeedback(data: CreateFeedbackDTO) {
        // Verificar si ya existe feedback para este request
        const existing = await feedbackRepository.findByRequestId(data.requestId);
        if (existing) {
            throw new Error('Ya existe feedback para este pedido');
        }

        const feedback = await feedbackRepository.create(data);

        // Si el usuario indica que NO se hizo el trabajo, actualizamos el estado del pedido a 'no_cumplido'
        // Esto mantiene la coherencia del sistema y facilita reportes/matching.
        if (data.workCompleted === false) {
            const prisma = (await import('../../../lib/prisma')).default;

            // Actualizamos Request
            await prisma.request.update({
                where: { id: data.requestId },
                data: { status: 'no_cumplido' }
            });

            // Registramos el evento para trazabilidad
            // Asumiendo que podemos obtener el professionalId del pedido o lo pasamos.
            // Para hacerlo robusto, buscamos el pedido primero.
            const request = await prisma.request.findUnique({ where: { id: data.requestId } });
            if (request && request.professionalId) {
                await prisma.requestEvent.create({
                    data: {
                        requestId: data.requestId,
                        professionalId: request.professionalId,
                        eventType: 'no_cumplido'
                    }
                });
            }
        }

        return feedback;
    }

    async getFeedbackByRequest(requestId: string) {
        // Obtener feedback de un pedido
    }
}

export default new FeedbackService();
