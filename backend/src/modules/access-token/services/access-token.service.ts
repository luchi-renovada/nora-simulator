import accessTokenRepository from '../repositories/access-token.repository';
import profesionalRepository from '../../professional/repositories/professional.repository';

export class AccessTokenService {
    async generateToken(professionalId: string) {
        // Generar token simple (en producción usar crypto o uuid)
        const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

        const created = await accessTokenRepository.create(professionalId, token, expiresAt);

        return {
            token: created.token,
            expiresAt: created.expiresAt
        };
    }

    async validateToken(token: string) {
        // Validar token y autenticar
    }
}

export default new AccessTokenService();
