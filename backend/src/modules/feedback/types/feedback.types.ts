export interface CreateFeedbackDTO {
    requestId: string;
    workCompleted: boolean;
    recommended: boolean;
    comment?: string;
}

export interface FeedbackResponseDTO {
    id: string;
    requestId: string;
    workCompleted: boolean;
    recommended: boolean;
    comment: string | null;
    createdAt: Date;
}
