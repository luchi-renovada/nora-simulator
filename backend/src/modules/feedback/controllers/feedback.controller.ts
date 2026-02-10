import { Request, Response, NextFunction } from 'express';
import feedbackService from '../services/feedback.service';

export class FeedbackController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { requestId, workCompleted, recommended, comment } = req.body;

            const feedback = await feedbackService.submitFeedback({
                requestId,
                workCompleted,
                recommended,
                comment
            });

            res.status(201).json({
                feedbackId: feedback.id,
                workCompleted: feedback.workCompleted,
                recommended: feedback.recommended
            });
        } catch (error) {
            next(error);
        }
    }

    async getByRequest(req: Request, res: Response, next: NextFunction) {
        try {
            // Obtener feedback por ID de pedido
            res.status(200).json({ message: 'Not implemented yet' });
        } catch (error) {
            next(error);
        }
    }
}

export default new FeedbackController();
