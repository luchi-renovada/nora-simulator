import categoryRepository from '../repositories/category.repository';
import { CreateCategoryDTO, UpdateCategoryDTO } from '../types/category.types';

export class CategoryService {
    async createCategory(data: CreateCategoryDTO) {
        return await categoryRepository.create(data);
    }

    async getAllCategories(name?: string) {
        return await categoryRepository.findAll(name);
    }

    async getCategoryById(id: string) {
        const category = await categoryRepository.findById(id);
        if (!category) {
            throw new Error('Rubro no encontrado');
        }
        return category;
    }

    async updateCategory(id: string, data: UpdateCategoryDTO) {
        await this.getCategoryById(id);
        return await categoryRepository.update(id, data);
    }

    async deleteCategory(id: string) {
        // Validación de negocio: No eliminar si está asociado
        const category = await categoryRepository.findById(id) as any; // any to access _count which is dynamic
        if (!category) {
            throw new Error('Rubro no encontrado');
        }

        const { _count } = category;
        if (_count.professionals > 0 || _count.requests > 0) {
            throw new Error('No se puede eliminar el rubro porque tiene profesionales o pedidos asociados');
        }

        return await categoryRepository.delete(id);
    }
}

export default new CategoryService();
