import { Location } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateLocationDTO, UpdateLocationDTO } from '../types/location.types';

export class LocationRepository {
    async create(data: CreateLocationDTO): Promise<Location> {
        return await prisma.location.create({
            data
        });
    }

    async findAll(name?: string): Promise<Location[]> {
        return await prisma.location.findMany({
            where: name ? {
                name: {
                    contains: name,
                    mode: 'insensitive'
                }
            } : undefined,
            orderBy: { name: 'asc' },
            include: {
                parent: true,
                children: true
            }
        });
    }

    async findById(id: string): Promise<Location | null> {
        return await prisma.location.findUnique({
            where: { id },
            include: {
                parent: true,
                children: true,
                _count: {
                    select: {
                        children: true,
                        professionalLocations: true,
                        requests: true
                    }
                }
            }
        });
    }

    async update(id: string, data: UpdateLocationDTO): Promise<Location> {
        return await prisma.location.update({
            where: { id },
            data
        });
    }

    async delete(id: string): Promise<Location> {
        return await prisma.location.delete({
            where: { id }
        });
    }
}

export default new LocationRepository();
