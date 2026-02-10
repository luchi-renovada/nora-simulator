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

    async findBestProfessional(): Promise<Professional | null> {
        // Query Explicación:
        // 1. Seleccionamos el profesional (p.*)
        // 2. Hacemos LEFT JOIN con RequestEvent filtrando por 'aceptado' para contar cuántos tiene.
        // 3. Filtramos con NOT EXISTS aquellos que tengan ALGÚN feedback negativo (workCompleted=false o recommended=false).
        // 4. Agrupamos por profesional.
        // 5. Ordenamos por cantidad de eventos aceptados DESC, luego por fecha de registro ASC (más antiguo).
        // 6. Limitamos a 1.

        const result = await prisma.$queryRaw<Professional[]>`
            SELECT p.*
            FROM "Professional" p
            LEFT JOIN "RequestEvent" re ON p.id = re."professionalId" AND re."eventType" = 'aceptado'
            WHERE NOT EXISTS (
                SELECT 1
                FROM "Request" r
                JOIN "Feedback" f ON r.id = f."requestId"
                WHERE r."professionalId" = p.id
                AND (f."workCompleted" = false OR f."recommended" = false)
            )
            GROUP BY p.id
            ORDER BY COUNT(re.id) DESC, p."createdAt" ASC
            LIMIT 1;
        `;

        // Prisma devuelve un array en raw queries
        return result[0] || null;
    }
}

export default new ProfessionalRepository();
