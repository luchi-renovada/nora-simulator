import { Request, Response, NextFunction } from 'express';

export const validateCreateFeedback = (req: Request, res: Response, next: NextFunction) => {
    const { requestId, recommended } = req.body;

    if (!requestId || recommended === undefined || recommended === null) {
        res.status(400).json({
            message: 'Faltan campos obligatorios: requestId, recommended (boolean)'
        });
        return;
    }

    if (typeof recommended !== 'boolean') {
        res.status(400).json({ message: 'recommended debe ser un valor booleano' });
        return;
    }

    next();
};
