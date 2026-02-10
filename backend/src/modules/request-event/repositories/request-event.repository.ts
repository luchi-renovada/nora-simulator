import { RequestEvent } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateRequestEventDTO } from '../types/request-event.types';

export class RequestEventRepository {
    async create(data: CreateRequestEventDTO): Promise<RequestEvent> {
        return await prisma.requestEvent.create({
            data: {
                requestId: data.requestId,
                professionalId: data.professionalId,
                eventType: data.eventType
            }
        });
    }

    async findAllByRequestId(requestId: string): Promise<RequestEvent[]> {
        // Implementación pendiente
        return [];
    }

    async findAllByProfessionalId(professionalId: string): Promise<RequestEvent[]> {
        // Implementación pendiente
        return [];
    }
}

export default new RequestEventRepository();
