export interface CreateRequestEventDTO {
    requestId: string;
    professionalId: string;
    eventType: string; // asignado | aceptado | rechazado | sin_respuesta | finalizado | no_cumplido
}

export interface RequestEventResponseDTO {
    id: string;
    requestId: string;
    professionalId: string;
    eventType: string;
    createdAt: Date;
}
