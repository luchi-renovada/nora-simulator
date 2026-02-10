import { Router } from 'express';
import membershipController from '../controllers/membership.controller';
import { validateCreateMembership } from '../validations/membership.validation';

const router = Router();

router.post('/', validateCreateMembership, membershipController.create);
router.get('/:professionalId/status', membershipController.getStatus);

export default router;
