import { Router } from 'express';
import botController from '../controllers/bot.controller';

const router = Router();

router.post('/message', botController.incomingMessage);
router.get('/updates', botController.pollUpdates);

export default router;
