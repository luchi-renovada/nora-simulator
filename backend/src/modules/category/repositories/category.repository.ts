import { Category } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateCategoryDTO, UpdateCategoryDTO } from '../types/category.types';

export class CategoryRepository {
    async create(data: CreateCategoryDTO): Promise<Category> {
        return await prisma.category.create({
            data
        });
    }

    async findAll(name?: string): Promise<Category[]> {
        return await prisma.category.findMany({
            where: name ? {
                name: {
                    contains: name,
                    mode: 'insensitive'
                }
            } : undefined,
            orderBy: { name: 'asc' }
        });
    }

    async findById(id: string): Promise<Category | null> {
        return await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { professionals: true, requests: true }
                }
            }
        });
    }

    async update(id: string, data: UpdateCategoryDTO): Promise<Category> {
        return await prisma.category.update({
            where: { id },
            data
        });
    }

    async delete(id: string): Promise<Category> {
        return await prisma.category.delete({
            where: { id }
        });
    }
}

export default new CategoryRepository();
