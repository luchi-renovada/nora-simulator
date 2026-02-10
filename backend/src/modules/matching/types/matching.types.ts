export interface ScoredProfessional {
    professionalId: string;
    phone: string;
    score: number;
    breakdown: {
        compliance: number;
        response: number;
        recommendation: number;
        fairness: number;
    };
    debugInfo?: any;
}

export interface MatchingCriteria {
    categoryId: string;
    locationId: string;
    excludeProfessionalIds?: string[];
}
