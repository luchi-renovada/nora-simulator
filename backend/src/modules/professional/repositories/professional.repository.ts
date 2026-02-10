import { Professional } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateProfessionalDTO, UpdateProfessionalDTO } from '../types/professional.types';

export class ProfessionalRepository {
    async create(data: CreateProfessionalDTO): Promise<Professional> {
        return await prisma.professional.create({
            data: {
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                categoryId: data.categoryId,
                status: 'pendiente',
                locations: {
                    create: data.locationIds.map(locationId => ({
                        locationId
                    }))
                }
            }
        });
    }

    async findAll(take: number = 10, skip: number = 0, search?: string, filters?: { status?: string, categoryId?: string, locationId?: string, fromDate?: string, toDate?: string }): Promise<{ total: number; professionals: Professional[] }> {
        const where: any = {};

        if (search) {
            where.OR = [
                { firstName: { contains: search, mode: 'insensitive' } },
                { lastName: { contains: search, mode: 'insensitive' } },
                { phone: { contains: search, mode: 'insensitive' } }
            ];
        }

        if (filters?.status && filters.status !== 'todos') {
            where.status = filters.status;
        }

        if (filters?.categoryId && filters.categoryId !== 'todos') {
            where.categoryId = filters.categoryId;
        }

        if (filters?.locationId && filters.locationId !== 'todos') {
            where.locations = {
                some: {
                    locationId: filters.locationId
                }
            };
        }

        if (filters?.fromDate || filters?.toDate) {
            where.createdAt = {};
            if (filters.fromDate) where.createdAt.gte = new Date(filters.fromDate);
            if (filters.toDate) where.createdAt.lte = new Date(filters.toDate);
        }

        const [total, professionals] = await Promise.all([
            prisma.professional.count({ where }),
            prisma.professional.findMany({
                where,
                take,
                skip,
                orderBy: { createdAt: 'desc' },
                include: { category: true }
            })
        ]);
        return { total, professionals };
    }

    async findById(id: string): Promise<Professional | null> {
        return await prisma.professional.findUnique({
            where: { id },
            include: {
                category: true,
                locations: { include: { location: true } },
                requests: {
                    include: {
                        user: true,
                        category: true,
                        location: true
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                },
                requestEvents: {
                    where: { eventType: 'rechazado' },
                    include: {
                        request: {
                            include: {
                                user: true,
                                category: true,
                                location: true
                            }
                        }
                    },
                    orderBy: {
                        createdAt: 'desc'
                    }
                }
            }
        });
    }

    async findByPhone(phone: string): Promise<Professional | null> {
        return await prisma.professional.findUnique({
            where: { phone },
            include: { locations: true }
        });
    }

    async findAvailable(categoryId: string, locationId: string): Promise<Professional | null> {
        // Encontrar un profesional activo en esa categoría y zona
        return await prisma.professional.findFirst({
            where: {
                status: 'activo',
                categoryId: categoryId,
                locations: {
                    some: {
                        locationId: locationId
                    }
                }
            },
            orderBy: { createdAt: 'asc' } // "Round robin" simple: el más antiguo primero
        });
    }

    async updateStatus(id: string, status: string): Promise<Professional> {
        return await prisma.professional.update({
            where: { id },
            data: { status }
        });
    }

    async update(id: string, data: UpdateProfessionalDTO): Promise<Professional> {
        return await prisma.professional.update({
            where: { id },
            data
        });
    }

    async delete(id: string): Promise<Professional> {
        return await prisma.professional.delete({
            where: { id }
        });
    }
}

export default new ProfessionalRepository();
