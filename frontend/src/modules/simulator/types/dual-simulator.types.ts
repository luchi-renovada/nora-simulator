export type SenderType = 'me' | 'other';

export interface WhatsAppMessage {
    id: string;
    text: string;
    sender: SenderType; // 'me' es el usuario del teléfono, 'other' es el bot/sistema
    timestamp: Date;
    status: 'sent' | 'delivered' | 'read';
}

export interface BlockState {
    phone: string;
    messages: WhatsAppMessage[];
    isRegistered: boolean;
}
