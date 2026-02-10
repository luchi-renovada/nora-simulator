export interface Location {
    id: string;
    name: string;
    description?: string | null;
    parentId?: string | null;
    parent?: Location | null;
    children?: Location[];
    createdAt: string;
    updatedAt: string;
}

export interface LocationListResponse {
    locations: Location[];
    total: number;
}

export interface LocationQuery {
    page?: number;
    limit?: number;
    search?: string;
}

export interface CreateLocationDto {
    name: string;
    description?: string;
    parentId?: string | null;
}

export interface UpdateLocationDto {
    name?: string;
    description?: string;
    parentId?: string | null;
}
