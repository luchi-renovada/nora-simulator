import { Request, Response, NextFunction } from 'express';
import membershipService from '../services/membership.service';

export class MembershipController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { professionalId, startedAt, expiresAt } = req.body;

            const membership = await membershipService.createMembership({
                professionalId,
                status: 'activa',
                startedAt: new Date(startedAt),
                expiresAt: new Date(expiresAt)
            });

            res.status(201).json({
                membershipId: membership.id,
                status: membership.status
            });
        } catch (error) {
            next(error);
        }
    }

    async getStatus(req: Request, res: Response, next: NextFunction) {
        try {
            // Consultar estado de membresía
            res.status(200).json({ message: 'Not implemented yet' });
        } catch (error) {
            next(error);
        }
    }
}

export default new MembershipController();
