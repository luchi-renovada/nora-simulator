import professionalRepository from '../repositories/professional.repository';
import membershipRepository from '../../membership/repositories/membership.repository';
import requestRepository from '../../request/repositories/request.repository';
import { CreateProfessionalDTO, UpdateProfessionalDTO } from '../types/professional.types';

export class ProfessionalService {
    async registerProfessional(data: CreateProfessionalDTO) {
        // Verificar si ya existe por teléfono
        const existing = await professionalRepository.findByPhone(data.phone);
        if (existing) {
            // Si ya existe, lo retornamos (Idempotencia para el simulador/MVP)
            return existing;
        }

        return await professionalRepository.create(data);
    }

    async getProfessionalById(id: string) {
        const professional = await professionalRepository.findById(id);
        if (!professional) {
            throw new Error('Profesional no encontrado');
        }
        return professional;
    }

    async updateProfessionalStatus(id: string, status: string) {
        await this.getProfessionalById(id); // Ensure exists
        return await professionalRepository.updateStatus(id, status);
    }

    async updateProfessional(id: string, data: UpdateProfessionalDTO) {
        await this.getProfessionalById(id); // Ensure exists
        return await professionalRepository.update(id, data);
    }

    async getAllProfessionals(page: number = 1, limit: number = 10, search?: string, filters?: any) {
        const skip = (page - 1) * limit;
        return await professionalRepository.findAll(limit, skip, search, filters);
    }

    async hasActiveMembership(phone: string): Promise<boolean> {
        const pro = await professionalRepository.findByPhone(phone);
        if (!pro) return false;

        const membership = await membershipRepository.findActiveByProfessionalId(pro.id);

        return !!membership;
    }

    /**
     * Evalúa la reputación y aplica penalizaciones automáticas
     * Trigger: Cuando un pedido pasa a 'no_cumplido'
     */
    async assessReputation(professionalId: string) {
        // Contar incumplimientos históricos
        const failures = await requestRepository.countFailuresByProfessional(professionalId);

        const pro = await this.getProfessionalById(professionalId);

        // Si ya está suspendido, no hacemos nada
        if (pro.status === 'suspendido') return;

        // Reglas de penalización
        let newStatus = pro.status;

        if (failures >= 2) {
            newStatus = 'suspendido';
            console.log(`🚫 Profesional ${pro.phone} SUSPENDIDO automáticamente por acumulación de fallos.`);
        } else if (failures === 1 && pro.status !== 'observacion') {
            newStatus = 'observacion';
            console.log(`⚠️ Profesional ${pro.phone} puesto en OBSERVACIÓN por primer fallo.`);
        }

        if (newStatus !== pro.status) {
            await this.updateProfessionalStatus(professionalId, newStatus);
        }
    }

    async getBestProfessional() {
        return await professionalRepository.findBestProfessional();
    }
}

export default new ProfessionalService();
