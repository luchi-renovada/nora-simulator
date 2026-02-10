import { Prisma } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateUserDTO } from '../types/user.types';

class UserRepository {
    async create(data: CreateUserDTO) {
        return await prisma.user.create({
            data
        });
    }

    async findByPhone(phone: string) {
        return await prisma.user.findUnique({
            where: { phone }
        });
    }

    async findById(id: string) {
        return await prisma.user.findUnique({
            where: { id },
            include: {
                requests: {
                    include: {
                        category: true,
                        professional: true,
                        location: true,
                        feedback: true
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });
    }

    async findAll(take: number = 10, skip: number = 0, search?: string, filters?: { status?: string, fromDate?: string, toDate?: string, locationId?: string, categoryId?: string }) {
        const where: Prisma.UserWhereInput = {};

        if (search) {
            where.OR = [
                { firstName: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } }
            ];
        }

        if (filters?.status && filters.status !== 'todos') {
            where.status = filters.status;
        }

        if (filters?.fromDate || filters?.toDate) {
            where.createdAt = {};
            if (filters.fromDate) where.createdAt.gte = new Date(filters.fromDate);
            if (filters.toDate) where.createdAt.lte = new Date(filters.toDate);
        }

        // Filtros basados en Pedidos (Si el usuario pidió algo en esa zona/rubro)
        if ((filters?.locationId && filters.locationId !== 'todos') || (filters?.categoryId && filters.categoryId !== 'todos')) {
            const requestFilter: Prisma.RequestListRelationFilter = {
                some: {}
            };

            if (filters.locationId && filters.locationId !== 'todos') {
                requestFilter.some = { ...requestFilter.some, locationId: filters.locationId };
            }
            if (filters.categoryId && filters.categoryId !== 'todos') {
                requestFilter.some = { ...requestFilter.some, categoryId: filters.categoryId };
            }

            where.requests = requestFilter;
        }

        const [total, users] = await Promise.all([
            prisma.user.count({ where }),
            prisma.user.findMany({
                where,
                take,
                skip,
                orderBy: { createdAt: 'desc' }
            })
        ]);
        return { total, users };
    }
    async updateStatus(id: string, status: string) {
        return await prisma.user.update({
            where: { id },
            data: { status }
        });
    }

    async findOldest() {
        return await prisma.user.findFirst({
            orderBy: {
                createdAt: 'asc'
            }
        });
    }

    async findNewest() {
        return await prisma.user.findFirst({
            orderBy: {
                createdAt: 'desc'
            }
        });
    }
}

export default new UserRepository();
