export interface CreateRequestDTO {
    userId: string;
    categoryId: string;
    locationId: string;
    locationSource: 'user' | 'inferred' | 'bot_inferred';
    description: string;
    photos?: string[];
}

export interface UpdateRequestStatusDTO {
    status: string;
    professionalId?: string;
}

export interface RequestResponseDTO {
    id: string;
    userId: string;
    categoryId: string;
    locationId: string;
    status: string;
    description: string;
    professionalId?: string | null;
    createdAt: Date;
    updatedAt: Date;
}
