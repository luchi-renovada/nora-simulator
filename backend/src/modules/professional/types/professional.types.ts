export interface CreateProfessionalDTO {
    firstName: string;
    lastName: string;
    phone: string;
    categoryId: string;
    locationIds: string[];
}

export interface UpdateProfessionalDTO {
    firstName?: string;
    lastName?: string;
    phone?: string;
    status?: string;
    categoryId?: string;
}

export interface ProfessionalResponseDTO {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: string;
    categoryId: string;
    createdAt: Date;
}

export interface ProfessionalQueryDTO {
    page?: number;
    limit?: number;
}
