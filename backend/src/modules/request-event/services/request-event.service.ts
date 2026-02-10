import requestEventRepository from '../repositories/request-event.repository';
import { CreateRequestEventDTO } from '../types/request-event.types';

export class RequestEventService {
    async logEvent(data: CreateRequestEventDTO) {
        // Aquí podríamos agregar validaciones de reglas de negocio futuras 
        // (ej. no permitir aceptar un pedido ya finalizado)
        return await requestEventRepository.create(data);
    }

    async getRequestHistory(requestId: string) {
        // Obtener historial de un pedido
    }

    async getProfessionalHistory(professionalId: string) {
        // Obtener historial de un profesional
    }
}

export default new RequestEventService();
