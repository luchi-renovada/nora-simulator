import { Request, Response, NextFunction } from 'express';
import accessTokenService from '../services/access-token.service';

export class AccessTokenController {
    async requestToken(req: Request, res: Response, next: NextFunction) {
        try {
            // Solicitar token de acceso
            res.status(200).json({ message: 'Not implemented yet' });
        } catch (error) {
            next(error);
        }
    }

    async generateToken(req: Request, res: Response, next: NextFunction) {
        try {
            const { professionalId } = req.body;
            const tokenData = await accessTokenService.generateToken(professionalId);

            res.status(201).json(tokenData);
        } catch (error) {
            next(error);
        }
    }

    async validateToken(req: Request, res: Response, next: NextFunction) {
        try {
            // Validar y canjear token
            res.status(200).json({ message: 'Not implemented yet' });
        } catch (error) {
            next(error);
        }
    }
}

export default new AccessTokenController();
