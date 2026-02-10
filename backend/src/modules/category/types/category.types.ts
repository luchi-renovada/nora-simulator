export interface CreateCategoryDTO {
    name: string;
}

export interface UpdateCategoryDTO {
    name?: string;
    active?: boolean;
}

export interface CategoryQueryDTO {
    q?: string;
}
