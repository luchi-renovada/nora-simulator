import { Router } from 'express';
import requestController from '../controllers/request.controller';
import { validateCreateRequest, validateUpdateRequestStatus } from '../validations/request.validation';

const router = Router();

router.post('/', validateCreateRequest, requestController.create);
router.get('/:id', requestController.getOne);
router.patch('/:id/status', validateUpdateRequestStatus, requestController.updateStatus);

export default router;
