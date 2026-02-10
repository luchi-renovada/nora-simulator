export interface CreateMembershipDTO {
    professionalId: string;
    status: 'activa' | 'inactiva';
    startedAt: Date;
    expiresAt: Date;
}

export interface MembershipResponseDTO {
    id: string;
    professionalId: string;
    status: string;
    expiresAt: Date;
}
