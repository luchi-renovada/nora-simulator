export type UserRole = 'USER' | 'PROFESSIONAL';

export interface ChatMessage {
    id: string;
    sender: 'user' | 'professional' | 'system';
    text: string;
    timestamp: Date;
    type?: 'text' | 'action_log';
}

export interface SimulatorState {
    role: UserRole;
    phoneNumber: string;
    requestId: string | null;
    professionalId: string | null;
    requestStatus: 'IDLE' | 'CREATED' | 'ASSIGNED' | 'IN_PROGRESS' | 'FINISHED';
}
