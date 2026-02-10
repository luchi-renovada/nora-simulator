export interface Category {
    id: string;
    name: string;
    active: boolean;
    createdAt?: string;
    updatedAt?: string;
}

export interface CategoryListResponse {
    categories: Category[];
    total: number;
}

export interface CreateCategoryDto {
    name: string;
}

export interface UpdateCategoryDto {
    name?: string;
    active?: boolean;
}
