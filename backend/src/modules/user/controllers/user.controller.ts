import { Request, Response, NextFunction } from 'express';
import userService from '../services/user.service';

class UserController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const user = await userService.registerUser(req.body);
            res.status(201).json(user);
        } catch (error) {
            next(error);
        }
    }

    async getById(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const user = await userService.findByIdOrPhone(id as string);
            res.json(user);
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
                locationId: req.query.locationId as string,
                categoryId: req.query.categoryId as string,
                fromDate: req.query.fromDate as string,
                toDate: req.query.toDate as string
            };
            const result = await userService.getAllUsers(page, limit, search, filters);
            res.json(result);
        } catch (error) {
            next(error);
        }
    }
    async updateStatus(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const user = await userService.updateUserStatus(id as string, status);
            res.json(user);
        } catch (error) {
            next(error);
        }
    }
}

export default new UserController();
