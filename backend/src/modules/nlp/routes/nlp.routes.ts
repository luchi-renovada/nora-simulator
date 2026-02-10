import { Router } from 'express';
import nlpController from '../controllers/nlp.controller';

const router = Router();

router.post('/match-location', nlpController.matchLocation);
router.post('/match-category', nlpController.matchCategory);

export default router;
