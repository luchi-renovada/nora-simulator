import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../../../lib/jwt';

// Extend Express Request type
declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        res.sendStatus(401);
        return;
    }

    const payload = verifyToken(token);

    if (!payload) {
        res.sendStatus(403);
        return;
    }

    req.user = payload;
    next();
};

export const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'admin') {
        res.status(403).json({ message: 'Requiere rol de administrador' });
        return;
    }
    next();
};
