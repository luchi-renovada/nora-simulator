import { Router } from 'express';
import professionalController from '../controllers/professional.controller';
import { validateCreateProfessional, validateUpdateProfessional, validateUpdateStatus, validateGetById } from '../validations/professional.validation';

const router = Router();

router.post('/', validateCreateProfessional, professionalController.create);

// Rutas administrativas
router.get('/', professionalController.getAll);
router.get('/:id', validateGetById, professionalController.getOne);
router.patch('/:id', validateUpdateProfessional, professionalController.update);
router.patch('/:id/status', validateUpdateStatus, professionalController.updateStatus);

export default router;
