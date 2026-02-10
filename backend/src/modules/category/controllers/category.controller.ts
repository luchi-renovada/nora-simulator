import { Request, Response, NextFunction } from 'express';
import categoryService from '../services/category.service';

export class CategoryController {
    async create(req: Request, res: Response, next: NextFunction) {
        try {
            const category = await categoryService.createCategory(req.body);
            res.status(201).json(category);
        } catch (error) {
            next(error);
        }
    }

    async getAll(req: Request, res: Response, next: NextFunction) {
        try {
            const { q } = req.query;
            const categories = await categoryService.getAllCategories(q as string);
            res.json(categories);
        } catch (error) {
            next(error);
        }
    }

    async getOne(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const category = await categoryService.getCategoryById(id as string);
            res.json(category);
        } catch (error) {
            next(error);
        }
    }

    async update(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            const category = await categoryService.updateCategory(id as string, req.body);
            res.json(category);
        } catch (error) {
            next(error);
        }
    }

    async delete(req: Request, res: Response, next: NextFunction) {
        try {
            const { id } = req.params;
            await categoryService.deleteCategory(id as string);
            res.status(204).send();
        } catch (error) {
            res.status(400).json({ message: error instanceof Error ? error.message : 'Error al eliminar' });
        }
    }
}

export default new CategoryController();
