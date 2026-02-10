import membershipRepository from '../repositories/membership.repository';
import { CreateMembershipDTO } from '../types/membership.types';

export class MembershipService {
    async createMembership(data: CreateMembershipDTO) {
        // En el futuro aquí validaremos si el profesional existe llamando a otro servicio/repo
        // O si ya tiene una activa para extenderla en lugar de crear nueva.
        return await membershipRepository.create(data);
    }

    async checkMembershipStatus(professionalId: string) {
        // Verificar si tiene membresía activa
    }
}

export default new MembershipService();
