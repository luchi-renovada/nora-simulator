import { Router } from 'express';
import feedbackController from '../controllers/feedback.controller';
import { validateCreateFeedback } from '../validations/feedback.validation';

const router = Router();

router.post('/', validateCreateFeedback, feedbackController.create);
router.get('/request/:requestId', feedbackController.getByRequest);

export default router;
