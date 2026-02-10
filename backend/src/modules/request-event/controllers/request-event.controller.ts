import { Request, Response, NextFunction } from 'express';
import requestEventService from '../services/request-event.service';

export class RequestEventController {
    async logEvent(req: Request, res: Response, next: NextFunction) {
        try {
            const { requestId, professionalId, eventType } = req.body;

            const event = await requestEventService.logEvent({
                requestId,
                professionalId,
                eventType
            });

            res.status(201).json({
                eventId: event.id,
                eventType: event.eventType,
                createdAt: event.createdAt
            });
        } catch (error) {
            next(error);
        }
    }

    async getByRequestId(req: Request, res: Response, next: NextFunction) {
        try {
            // Obtener historial de un pedido
            res.status(200).json({ message: 'Not implemented yet' });
        } catch (error) {
            next(error);
        }
    }
}

export default new RequestEventController();
