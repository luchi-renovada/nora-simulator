import { Request, Response, NextFunction } from 'express';
import professionalService from '../services/professional.service';

export class ProfessionalController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const { firstName, lastName, phone, categoryId, locationIds } = req.body;

            const professional = await professionalService.registerProfessional({
                firstName,
                lastName,
                phone,
                categoryId,
                locationIds
            });

            res.status(201).json({
                professionalId: professional.id,
                status: professional.status
            });
        } catch (error) {
            next(error);
        }
    }


    async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const professional = await professionalService.getProfessionalById(id as string);
            res.json(professional);
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const professional = await professionalService.updateProfessional(id as string, req.body);
            res.json(professional);
        } catch (error) {
            next(error);
        }
    }

    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const professional = await professionalService.updateProfessionalStatus(id as string, status);
            res.json(professional);
        } catch (error) {
            next(error);
        }
    }

    async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 10;
            const search = req.query.search as string | undefined;
            const filters = {
                status: req.query.status as string,
                categoryId: req.query.categoryId as string,
                locationId: req.query.locationId as string,
                fromDate: req.query.fromDate as string,
                toDate: req.query.toDate as string
            };
            const result = await professionalService.getAllProfessionals(page, limit, search, filters);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
}

export default new ProfessionalController();
