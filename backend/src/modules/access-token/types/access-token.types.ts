export interface RequestTokenDTO {
    phone: string;
}

export interface GenerateTokenDTO {
    professionalId: string;
}

export interface AccessTokenResponseDTO {
    token: string;
    expiresAt: Date;
}
