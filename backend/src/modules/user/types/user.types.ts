export interface CreateUserDTO {
    phone: string;
    firstName?: string;
}


export interface UserResponseDTO {
    id: string;
    phone: string;
    firstName: string | null;
    createdAt: Date;
}

export interface UserQueryDTO {
    page?: number;
    limit?: number;
    search?: string;
}
