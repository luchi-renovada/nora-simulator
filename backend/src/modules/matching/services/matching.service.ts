import prisma from '../../../lib/prisma';
import { ScoredProfessional, MatchingCriteria } from '../types/matching.types';

export class MatchingService {
    private readonly WEIGHTS = {
        COMPLIANCE: 0.5, // 50% - Critical
        RESPONSE: 0.3,   // 30% - Important
        RECOMMENDATION: 0.1, // 10% - Tie breaker
        FAIRNESS: 0.1    // 10% - Anti-monopoly
    };

    private readonly MAX_ACTIVE_REQUESTS = 2;

    async findBestProfessional(criteria: MatchingCriteria): Promise<ScoredProfessional | null> {
        // 1. Fetch Candidates (Hard Filters)
        const candidates = await prisma.professional.findMany({
            where: {
                status: 'activo',
                categoryId: criteria.categoryId,
                locations: {
                    some: { locationId: criteria.locationId }
                },
                id: {
                    notIn: criteria.excludeProfessionalIds || []
                }
            },
            include: {
                requests: {
                    where: {
                        // We need history for scoring, but also active requests for saturation check
                        // Let's fetch last 20 requests for scoring context
                        // AND "active" requests for saturation
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 20,
                    include: {
                        requestEvents: true,
                        feedback: true
                    }
                },
                requestEvents: {
                    // Get all events for response rate calculation (or limit to recent)
                    orderBy: { createdAt: 'desc' },
                    take: 20
                }
            }
        });

        const eligibleCandidates: ScoredProfessional[] = [];

        for (const pro of candidates) {
            // ---------------------------------------------------------
            // 0. Saturation Filter (Hard Filter)
            // ---------------------------------------------------------
            const activeRequests = pro.requests.filter(r =>
                ['asignado', 'aceptado', 'en_curso'].includes(r.status)
            ).length;

            if (activeRequests >= this.MAX_ACTIVE_REQUESTS) {
                continue; // Skip saturated professional
            }

            // ---------------------------------------------------------
            // 1. Calculates Scores
            // ---------------------------------------------------------

            // A. Compliance Score (0-100)
            const closedRequests = pro.requests.filter(r => ['finalizado', 'no_cumplido'].includes(r.status));
            let complianceScore = 80; // Start conservative for new pros

            if (closedRequests.length > 0) {
                // Count failures: explicit 'no_cumplido' OR feedback saying work wasn't done
                const failures = closedRequests.filter(r =>
                    r.status === 'no_cumplido' ||
                    (r.feedback && r.feedback.workCompleted === false)
                ).length;

                if (failures === 0) {
                    complianceScore = 100; // Perfect record
                } else if (failures === 1) {
                    complianceScore = 20; // Severe penalty for first failure (was 50)
                } else {
                    complianceScore = 0; // >1 failure = 0 score
                }
            }

            // B. Response Rate Score (0-100)
            let responseScore = 80; // Start conservative
            const recentAssignments = pro.requests.length;
            if (recentAssignments > 0) {
                responseScore = 100; // Assume good until proven bad
                const ignored = pro.requests.filter(r => r.status === 'sin_respuesta').length;
                if (ignored > 0) {
                    responseScore = Math.max(0, 100 - (ignored * 25));
                }
            }

            // C. Recommendation Score (0-100)
            let recommendationScore = 50; // Neutral start
            const feedbacks = pro.requests.map(r => r.feedback).filter(Boolean);
            if (feedbacks.length > 0) {
                const positive = feedbacks.filter(f => f?.recommended).length;
                const total = feedbacks.length;
                recommendationScore = (positive / total) * 100;
            }

            // D. Fairness / Distribution Score (0-100)
            let fairnessScore = 100;
            const lastAssignment = pro.requests[0]?.createdAt;
            if (lastAssignment) {
                const hoursSince = (Date.now() - new Date(lastAssignment).getTime()) / (1000 * 60 * 60);
                if (hoursSince < 4) fairnessScore = 0;        // Assigned very recently -> Give space
                else if (hoursSince < 24) fairnessScore = 50; // Assigned today -> Slight penalty
                else fairnessScore = 100;                     // > 1 day -> Full score
            }

            // Total Score
            const totalScore =
                (complianceScore * this.WEIGHTS.COMPLIANCE) +
                (responseScore * this.WEIGHTS.RESPONSE) +
                (recommendationScore * this.WEIGHTS.RECOMMENDATION) +
                (fairnessScore * this.WEIGHTS.FAIRNESS);

            eligibleCandidates.push({
                professionalId: pro.id,
                phone: pro.phone,
                score: totalScore,
                breakdown: {
                    compliance: complianceScore,
                    response: responseScore,
                    recommendation: recommendationScore,
                    fairness: fairnessScore
                }
            });
        }

        // Sort by Score DESC
        eligibleCandidates.sort((a, b) => b.score - a.score);

        return eligibleCandidates.length > 0 ? eligibleCandidates[0] : null;
    }
}

export default new MatchingService();
