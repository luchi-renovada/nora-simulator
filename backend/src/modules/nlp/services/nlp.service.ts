import { PrismaClient } from '@prisma/client';
import * as levenshtein from 'fast-levenshtein';

const prisma = new PrismaClient();

interface MatchResult {
    id: string;
    name: string;
    confidence: number;
}

class NlpService {
    private locations: { id: string; name: string }[] = [];
    private categories: { id: string; name: string }[] = [];

    constructor() {
        this.loadData();
    }

    async loadData() {
        this.locations = await prisma.location.findMany({ select: { id: true, name: true } });
        this.categories = await prisma.category.findMany({ select: { id: true, name: true } });
        console.log(`[NLP] Loaded ${this.locations.length} locations and ${this.categories.length} categories.`);
    }

    async matchCategory(input: string): Promise<MatchResult | null> {
        return this.findBestMatch(input, this.categories);
    }

    async matchLocations(input: string): Promise<MatchResult[]> {
        if (!input) return [];
        // Separar por comas, "y", "e", puntos
        const parts = input.split(/,|\sy\s|\se\s|\.|\s-\s/).map(p => p.trim()).filter(p => p.length > 2);

        const results: MatchResult[] = [];
        const seenIds = new Set<string>();

        for (const part of parts) {
            const match = this.findBestMatch(part, this.locations);
            if (match && !seenIds.has(match.id)) {
                results.push(match);
                seenIds.add(match.id);
            }
        }

        return results;
    }

    // Algoritmo simple: Busca la subcadena o palabra más parecida
    private normalize(str: string): string {
        return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    }

    private findBestMatch(input: string, candidates: { id: string; name: string }[]): MatchResult | null {
        if (!input || candidates.length === 0) return null;

        const cleanInput = this.normalize(input);
        const tokens = cleanInput.split(/\s+/);

        let bestMatch: MatchResult | null = null;
        let bestConfidence = 0;

        for (const candidate of candidates) {
            const cleanCandidate = this.normalize(candidate.name);

            // 1. Coincidencia directa (ignoring accents)
            if (cleanInput.includes(cleanCandidate)) {
                return { id: candidate.id, name: candidate.name, confidence: 1.0 };
            }

            // 2. Token Matching
            for (const token of tokens) {
                if (token.length < 3) continue;

                // Compare token vs cleanCandidate
                const distance = levenshtein.get(token, cleanCandidate);
                const confidence = 1 - (distance / Math.max(token.length, cleanCandidate.length));

                if (confidence > 0.65 && confidence > bestConfidence) {
                    bestConfidence = confidence;
                    bestMatch = { id: candidate.id, name: candidate.name, confidence };
                }
            }
        }
        return bestMatch;
    }
}

export default new NlpService();
