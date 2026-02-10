import { AccessToken } from '@prisma/client';
import prisma from '../../../lib/prisma';

export class AccessTokenRepository {
    async create(professionalId: string, token: string, expiresAt: Date): Promise<AccessToken> {
        return await prisma.accessToken.create({
            data: {
                professionalId,
                token,
                expiresAt,
            }
        });
    }

    async findByToken(token: string): Promise<AccessToken | null> {
        // Implementación pendiente
        return null;
    }

    async markAsUsed(id: string): Promise<AccessToken> {
        // Implementación pendiente
        return {} as AccessToken;
    }
}

export default new AccessTokenRepository();
