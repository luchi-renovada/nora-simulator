import type { User, UserListResponse, UserQuery } from '../types/user.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const userService = {
    async getUsers(params: UserQuery): Promise<UserListResponse> {
        const query = new URLSearchParams();
        if (params.page) query.append('page', params.page.toString());
        if (params.limit) query.append('limit', params.limit.toString());
        if (params.status) query.append('status', params.status);
        if (params.locationId) query.append('locationId', params.locationId);
        if (params.categoryId) query.append('categoryId', params.categoryId);
        if (params.fromDate) query.append('fromDate', params.fromDate.toISOString());
        if (params.toDate) query.append('toDate', params.toDate.toISOString());

        const response = await fetch(`${API_URL}/api/user?${query.toString()}`);
        if (!response.ok) {
            throw new Error('Error al obtener usuarios');
        }
        return response.json();
    },

    async getUserById(id: string): Promise<User> {
        const response = await fetch(`${API_URL}/api/user/${id}`);
        if (!response.ok) {
            throw new Error('Error al obtener usuario');
        }
        return response.json();
    },

    async updateUserStatus(id: string, status: string): Promise<User> {
        const response = await fetch(`${API_URL}/api/user/${id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        if (!response.ok) {
            throw new Error('Error al actualizar estado del usuario');
        }
        return response.json();
    }
};
