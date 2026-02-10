import { Router } from 'express';
import requestEventController from '../controllers/request-event.controller';
import { validateLogEvent } from '../validations/request-event.validation';

const router = Router();

router.post('/', validateLogEvent, requestEventController.logEvent);
router.get('/request/:requestId', requestEventController.getByRequestId);

export default router;
