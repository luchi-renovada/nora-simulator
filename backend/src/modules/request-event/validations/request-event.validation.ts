import { Request, Response, NextFunction } from 'express';

export const validateLogEvent = (req: Request, res: Response, next: NextFunction) => {
    const { requestId, professionalId, eventType } = req.body;
    const validEvents = ['asignado', 'aceptado', 'rechazado', 'sin_respuesta', 'finalizado', 'no_cumplido'];

    if (!requestId || !professionalId || !eventType) {
        res.status(400).json({ message: 'Faltan campos obligatorios: requestId, professionalId, eventType' });
        return;
    }

    if (!validEvents.includes(eventType)) {
        res.status(400).json({
            message: `eventType inválido. Valores permitidos: ${validEvents.join(', ')}`
        });
        return;
    }

    next();
};

export const validateGetEvents = (req: Request, res: Response, next: NextFunction) => {
    next();
};
