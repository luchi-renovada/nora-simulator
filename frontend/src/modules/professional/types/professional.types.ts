export interface Request {
    id: string;
    description: string;
    status: string;
    createdAt: string;
}

export interface Professional {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    status: string;
    categoryId: string;
    category?: {
        id: string;
        name: string;
    };
    locations?: {
        location: {
            id: string;
            name: string;
        }
    }[];
    createdAt: string;
    requests?: {
        id: string;
        description: string;
        status: string;
        createdAt: string;
        location?: {
            name: string;
        };
        category?: {
            name: string;
        };
        user?: {
            firstName: string;
            phone: string;
        };
    }[];
}

export interface ProfessionalListResponse {
    professionals: Professional[];
    total: number;
}

export interface ProfessionalQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    categoryId?: string;
    locationId?: string;
    fromDate?: Date;
    toDate?: Date;
}
