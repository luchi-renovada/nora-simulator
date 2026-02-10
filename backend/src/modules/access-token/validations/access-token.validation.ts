import { Request, Response, NextFunction } from 'express';

export const validateRequestToken = (req: Request, res: Response, next: NextFunction) => {
    // Validación de teléfono
    next();
};

export const validateGenerateToken = (req: Request, res: Response, next: NextFunction) => {
    const { professionalId } = req.body;
    if (!professionalId || typeof professionalId !== 'string') {
        res.status(400).json({ message: 'professionalId es obligatorio y debe ser string' });
        return;
    }
    next();
};

export const validateTokenParam = (req: Request, res: Response, next: NextFunction) => {
    // Validación de token
    next();
};
