export interface Request {
    id: string;
    description: string;
    status: string;
    createdAt: string;
    categoryId: string;
    category?: {
        name: string;
    };
    professional?: {
        firstName: string;
        lastName: string;
    };
    location?: {
        name: string;
    };
    feedback?: {
        workCompleted: boolean;
        recommended: boolean;
        comment?: string;
    };
}

export interface User {
    id: string;
    phone: string;
    status: string;
    firstName?: string;
    createdAt: string;
    requests?: Request[];
}

export interface UserListResponse {
    users: User[];
    total: number;
}

export interface UserQuery {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    locationId?: string;
    categoryId?: string;
    fromDate?: Date;
    toDate?: Date;
}
