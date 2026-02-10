import { logger } from '../../../utils/logger';

export class NotificationService {
    /**
     * Envía una notificación genérica al profesional (Simulado)
     */
    async notifyProfessional(professionalId: string, message: string) {
        // En un sistema real, aquí buscaríamos el teléfono del pro y usaríamos la API de WhatsApp
        // Por ahora, simulamos con un log claro.

        // TODO: Get Professional Phone? Or assume context passed?
        // Let's assume passed or we'd fetch it. For log, id is enough.
        console.log(`📱 [WHATSAPP MOCK] To Professional (${professionalId}): "${message}"`);

        // logger.info(`Notification sent to pro ${professionalId}: ${message}`);
    }

    /**
     * Notifica expecíficamente sobre timeout
     */
    async notifyRequestTimeout(professionalId: string, requestId: string) {
        const message = `⏳ El pedido #${requestId.slice(-4)} ha expirado por falta de respuesta y fue reasignado a otro profesional.`;
        await this.notifyProfessional(professionalId, message);
    }
}

export default new NotificationService();
