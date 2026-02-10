import { Request, Response, NextFunction } from 'express';
import locationService from '../services/location.service';

export class LocationController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const location = await locationService.createLocation(req.body);
            res.status(201).json(location);
        } catch (error) {
            next(error);
        }
    }

    async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const { q } = req.query;
            const locations = await locationService.getAllLocations(q as string);
            res.json(locations);
        } catch (error) {
            next(error);
        }
    }

    async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const location = await locationService.getLocationById(id as string);
            res.json(location);
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const location = await locationService.updateLocation(id as string, req.body);
            res.json(location);
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            await locationService.deleteLocation(id as string);
            res.status(204).send();
        } catch (error) {
            res.status(400).json({ message: error instanceof Error ? error.message : 'Error al eliminar' });
        }
    }
}

export default new LocationController();
