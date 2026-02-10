export enum BotFlow {
    IDLE = 'IDLE',
    REGISTER_USER = 'REGISTER_USER',
    REGISTER_PROFESSIONAL = 'REGISTER_PROFESSIONAL',
    NEW_REQUEST = 'NEW_REQUEST',
    FEEDBACK = 'FEEDBACK'
}

export enum BotStep {
    // General
    NONE = 'NONE',

    // User Register
    ASK_NAME = 'ASK_NAME',
    ASK_ZONE = 'ASK_ZONE',

    // Pro Register
    ASK_NAME_PRO = 'ASK_NAME_PRO',
    ASK_PROFESSION = 'ASK_PROFESSION',
    ASK_ZONES_PRO = 'ASK_ZONES_PRO',
    ASK_AVAILABILITY = 'ASK_AVAILABILITY',

    // Request Flow
    ASK_DESCRIPTION = 'ASK_DESCRIPTION',
    ASK_PROBLEM_DETAILS = 'ASK_PROBLEM_DETAILS',
    ASK_IMAGES = 'ASK_IMAGES',

    // Feedback Flow
    ASK_WORK_COMPLETED = 'ASK_WORK_COMPLETED',
    ASK_RECOMMEND = 'ASK_RECOMMEND'
}

export interface BotSessionData {
    tempName?: string;
    tempCategory?: string;
    tempLocations?: string[];
    tempDescription?: string;
    tempImages?: string[];
    tempPhone?: string;
    [key: string]: any; // Permitir otras propiedades dinámicas como pendingAcceptRequestId
}
