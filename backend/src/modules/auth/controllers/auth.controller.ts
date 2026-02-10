import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';

class AuthController {
    async login(req: Request, res: Response, next: NextFunction) {
        try {
            const { email, password } = req.body;
            const result = await authService.login({ email, password });
            res.json(result);
        } catch (error) {
            res.status(401).json({ message: 'Credenciales inválidas' });
        }
    }

    async getMe(req: Request, res: Response) {
        // req.user viene del middleware
        res.json(req.user);
    }
}

export default new AuthController();
