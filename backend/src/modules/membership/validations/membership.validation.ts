import { Request, Response, NextFunction } from 'express';

export const validateCreateMembership = (req: Request, res: Response, next: NextFunction) => {
    const { professionalId, startedAt, expiresAt } = req.body;

    if (!professionalId || !startedAt || !expiresAt) {
        res.status(400).json({
            message: 'Faltan campos obligatorios: professionalId, startedAt, expiresAt'
        });
        return;
    }

    const start = new Date(startedAt);
    const expire = new Date(expiresAt);

    if (isNaN(start.getTime()) || isNaN(expire.getTime())) {
        res.status(400).json({ message: 'Las fechas deben ser válidas (ISO string)' });
        return;
    }

    if (expire <= start) {
        res.status(400).json({ message: 'La fecha de expiración debe ser posterior a la de inicio' });
        return;
    }

    next();
};
