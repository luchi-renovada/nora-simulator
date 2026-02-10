import { Request, Response, NextFunction } from 'express';
import nlpService from '../services/nlp.service';

class NlpController {
    async matchLocation(req: Request, res: Response, next: NextFunction) {
        try {
            const { text } = req.body;
            const matches = await nlpService.matchLocations(text);
            res.json(matches[0] || null);
        } catch (error) {
            next(error);
        }
    }

    async matchCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const { text } = req.body;
            const match = await nlpService.matchCategory(text);
            res.json(match);
        } catch (error) {
            next(error);
        }
    }
}

export default new NlpController();
