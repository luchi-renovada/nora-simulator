export interface CreateLocationDTO {
    name: string;
    type: 'country' | 'region' | 'zone';
    parentId?: string;
}

export interface UpdateLocationDTO {
    name?: string;
    type?: 'country' | 'region' | 'zone';
    parentId?: string;
    active?: boolean;
}

export interface LocationQueryDTO {
    q?: string;
}
