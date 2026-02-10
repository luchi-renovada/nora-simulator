import { Membership } from '@prisma/client';
import prisma from '../../../lib/prisma';
import { CreateMembershipDTO } from '../types/membership.types';

export class MembershipRepository {
    async create(data: CreateMembershipDTO): Promise<Membership> {
        return await prisma.membership.create({
            data: {
                professionalId: data.professionalId,
                status: data.status,
                startedAt: data.startedAt,
                expiresAt: data.expiresAt
            }
        });
    }

    async findActiveByProfessionalId(professionalId: string): Promise<Membership | null> {
        return await prisma.membership.findFirst({
            where: {
                professionalId: professionalId,
                status: 'activa',
                expiresAt: { gt: new Date() }
            }
        });
    }
}

export default new MembershipRepository();
