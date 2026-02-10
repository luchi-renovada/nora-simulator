import type { Location, LocationQuery, CreateLocationDto, UpdateLocationDto } from '../types/location.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const locationService = {
    async getLocations(search?: string): Promise<Location[]> {
        const query = new URLSearchParams();
        if (search) query.append('q', search);

        const response = await fetch(`${API_URL}/api/location?${query.toString()}`);
        if (!response.ok) {
            throw new Error('Error al obtener zonas');
        }
        return response.json();
    },

    async getLocationById(id: string): Promise<Location> {
        const response = await fetch(`${API_URL}/api/location/${id}`);
        if (!response.ok) {
            throw new Error('Error al obtener zona');
        }
        return response.json();
    },

    async createLocation(data: CreateLocationDto): Promise<Location> {
        const response = await fetch(`${API_URL}/api/location`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al crear zona');
        }
        return response.json();
    },

    async updateLocation(id: string, data: UpdateLocationDto): Promise<Location> {
        const response = await fetch(`${API_URL}/api/location/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al actualizar zona');
        }
        return response.json();
    },

    async deleteLocation(id: string): Promise<void> {
        const response = await fetch(`${API_URL}/api/location/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al eliminar zona');
        }
    }
};
