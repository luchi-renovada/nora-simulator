import { Request } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateRequestDTO, UpdateRequestStatusDTO } from '../types/request.types';
import matchingService from '../../matching/services/matching.service';

export class RequestRepository {
    // Método extendido que resuelve el usuario (buscar o crear) y crea el pedido en una transacción
    async createWithUserResolution(data: CreateRequestDTO, phone: string): Promise<Request> {
        return await prisma.$transaction(async (tx) => {
            // 1. Buscar usuario por teléfono
            let user = await tx.user.findUnique({
                where: { phone }
            });

            if (!user) {
                user = await tx.user.create({
                    data: { phone }
                });
            }

            // 2. Buscar MEJOR profesional disponible usando algoritmo NORA Matching
            const match = await matchingService.findBestProfessional({
                categoryId: data.categoryId,
                locationId: data.locationId
            });

            const professionalId = match ? match.professionalId : null;

            // 3. Crear el pedido
            const request = await tx.request.create({
                data: {
                    userId: user.id,
                    categoryId: data.categoryId,
                    locationId: data.locationId,
                    locationSource: data.locationSource,
                    description: data.description,
                    photos: data.photos || [],
                    professionalId: professionalId,
                    status: professionalId ? 'asignado' : 'creado'
                }
            });

            // 4. Registrar evento de asignación si hay pro
            if (professionalId) {
                await tx.requestEvent.create({
                    data: {
                        requestId: request.id,
                        professionalId: professionalId,
                        eventType: 'asignado'
                    }
                });
            }

            return request;
        });
    }

    async create(data: CreateRequestDTO): Promise<Request> {
        // Implementación standard requerida por interfaz base pero no usada por el controller actual
        return await prisma.request.create({
            data: {
                userId: data.userId,
                categoryId: data.categoryId,
                locationId: data.locationId,
                locationSource: data.locationSource,
                description: data.description,
                status: 'creado'
            }
        });
    }

    async findAll(): Promise<Request[]> {
        // Implementación pendiente
        return [];
    }

    async findById(id: string): Promise<Request | null> {
        return await prisma.request.findUnique({ where: { id } });
    }

    async findByUserId(userId: string): Promise<Request[]> {
        // Implementación pendiente
        return [];
    }

    async updateStatus(id: string, data: UpdateRequestStatusDTO): Promise<Request> {
        return await prisma.request.update({
            where: { id },
            data: {
                status: data.status,
                professionalId: data.professionalId // Optional update
            }
        });
    }

    async delete(id: string): Promise<Request> {
        // Implementación pendiente
        return {} as Request;
    }
    async countFailuresByProfessional(professionalId: string): Promise<number> {
        return await prisma.request.count({
            where: {
                professionalId: professionalId,
                status: 'no_cumplido'
            }
        });
    }
}

export default new RequestRepository();
