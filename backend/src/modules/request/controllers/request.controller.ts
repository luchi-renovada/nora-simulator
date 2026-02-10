import { Request, Response, NextFunction } from 'express';
import requestService from '../services/request.service';

export class RequestController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { phone, categoryId, locationId, description } = req.body;

            const request = await requestService.createRequest({
                categoryId,
                locationId,
                description,
                locationSource: 'user'
            }, phone);

            res.status(201).json({
                requestId: request.id,
                status: request.status
            });
        } catch (error) {
            next(error);
        }
    }

    async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            // Manejo de petición de obtención por ID
            res.status(200).json({ message: 'Not implemented yet' });
        } catch (error) {
            next(error);
        }
    }

    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { status } = req.body;

            const updatedRequest = await requestService.updateRequestStatus(id as string, { status });

            res.status(200).json(updatedRequest);
        } catch (error) {
            next(error);
        }
    }
}

export default new RequestController();
