import type { Category, CreateCategoryDto, UpdateCategoryDto } from '../types/category.types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const categoryService = {
    async getCategories(search?: string): Promise<Category[]> {
        const query = new URLSearchParams();
        if (search) query.append('q', search);

        const response = await fetch(`${API_URL}/api/category?${query.toString()}`);
        if (!response.ok) {
            throw new Error('Error al obtener rubros');
        }
        return response.json();
    },

    async getCategoryById(id: string): Promise<Category> {
        const response = await fetch(`${API_URL}/api/category/${id}`);
        if (!response.ok) {
            throw new Error('Error al obtener rubros');
        }
        return response.json();
    },

    async createCategory(data: CreateCategoryDto): Promise<Category> {
        const response = await fetch(`${API_URL}/api/category`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al crear rubro');
        }
        return response.json();
    },

    async updateCategory(id: string, data: UpdateCategoryDto): Promise<Category> {
        const response = await fetch(`${API_URL}/api/category/${id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al actualizar rubro');
        }
        return response.json();
    },

    async deleteCategory(id: string): Promise<void> {
        const response = await fetch(`${API_URL}/api/category/${id}`, {
            method: 'DELETE'
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(errorData.message || 'Error al eliminar rubro');
        }
    }
};
