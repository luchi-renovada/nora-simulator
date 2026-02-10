import { useState, useEffect, useCallback } from 'react';
import type { Category, CreateCategoryDto, UpdateCategoryDto } from '../types/category.types';
import { categoryService } from '../services/category.service';

export function useCategoryList() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchCategories = useCallback(async (search?: string) => {
        setLoading(true);
        setError(null);
        try {
            const data = await categoryService.getCategories(search);
            setCategories(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
        } finally {
            setLoading(false);
        }
    }, []);

    // Initial fetch
    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    return { categories, loading, error, fetchCategories, setCategories };
}

export function useCategoryMutations(onSuccess?: () => void) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const createCategory = async (data: CreateCategoryDto) => {
        setLoading(true);
        setError(null);
        try {
            await categoryService.createCategory(data);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const updateCategory = async (id: string, data: UpdateCategoryDto) => {
        setLoading(true);
        setError(null);
        try {
            await categoryService.updateCategory(id, data);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const deleteCategory = async (id: string) => {
        setLoading(true);
        setError(null);
        try {
            await categoryService.deleteCategory(id);
            if (onSuccess) onSuccess();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Error desconocido');
            throw err;
        } finally {
            setLoading(false);
        }
    };

    return { createCategory, updateCategory, deleteCategory, loading, error };
}
