import locationRepository from '../repositories/location.repository';
import { CreateLocationDTO, UpdateLocationDTO } from '../types/location.types';

export class LocationService {
    async createLocation(data: CreateLocationDTO) {
        // Validación adicional si fuera necesaria (ej: verificar que el parent exista)
        return await locationRepository.create(data);
    }

    async getAllLocations(name?: string) {
        return await locationRepository.findAll(name);
    }

    async getLocationById(id: string) {
        const location = await locationRepository.findById(id);
        if (!location) {
            throw new Error('Ubicación no encontrada');
        }
        return location;
    }

    async updateLocation(id: string, data: UpdateLocationDTO) {
        await this.getLocationById(id);
        return await locationRepository.update(id, data);
    }

    async deleteLocation(id: string) {
        const location = await locationRepository.findById(id) as any;
        if (!location) {
            throw new Error('Ubicación no encontrada');
        }

        const { _count } = location;

        // Regla: No eliminar si tiene hijos (jerarquía)
        if (_count.children > 0) {
            throw new Error('No se puede eliminar la ubicación porque tiene sub-ubicaciones dependientes');
        }

        // Regla: No eliminar si está asociada a profesionales o pedidos
        if (_count.professionalLocations > 0 || _count.requests > 0) {
            throw new Error('No se puede eliminar la ubicación porque tiene registros asociados (profesionales o pedidos)');
        }

        return await locationRepository.delete(id);
    }
}

export default new LocationService();
