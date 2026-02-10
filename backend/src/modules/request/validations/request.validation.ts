import { Request, Response, NextFunction } from 'express';

export const validateCreateRequest = (req: Request, res: Response, next: NextFunction) => {
    const { phone, categoryId, locationId, description } = req.body;

    if (!phone || !categoryId || !locationId || !description) {
        res.status(400).json({
            message: 'Faltan campos obligatorios: phone, categoryId, locationId, description'
        });
        return;
    }

    // Validaciones básicas adicionales podrían ir aquí

    next();
};

export const validateUpdateRequestStatus = (req: Request, res: Response, next: NextFunction) => {
    // Validación de entrada para actualización de estado
    next();
};
