import type { Professional, ProfessionalListResponse, ProfessionalQuery } from '../types/professional.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const professionalService = {
    async getProfessionals(params: ProfessionalQuery): Promise<ProfessionalListResponse> {
        const query = new URLSearchParams();
        if (params.page) query.append('page', params.page.toString());
        if (params.limit) query.append('limit', params.limit.toString());
        if (params.status) query.append('status', params.status);
        if (params.categoryId) query.append('categoryId', params.categoryId);
        if (params.locationId) query.append('locationId', params.locationId);
        if (params.fromDate) query.append('fromDate', params.fromDate.toISOString());
        if (params.toDate) query.append('toDate', params.toDate.toISOString());

        const response = await fetch(`${API_URL}/api/professional?${query.toString()}`);
        if (!response.ok) {
            throw new Error('Error al obtener profesionales');
        }
        return response.json();
    },

    async getProfessionalById(id: string): Promise<Professional> {
        const response = await fetch(`${API_URL}/api/professional/${id}`);
        if (!response.ok) {
            throw new Error('Error al obtener profesional');
        }
        return response.json();
    },

    async updateProfessionalStatus(id: string, status: string): Promise<Professional> {
        const response = await fetch(`${API_URL}/api/professional/${id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        if (!response.ok) {
            throw new Error('Error al actualizar estado del profesional');
        }
        return response.json();
    }
};
