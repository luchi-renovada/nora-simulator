import { Router } from 'express';
import userController from '../controllers/user.controller';
import { validateCreateUser, validateGetById, validateUpdateStatus, validateGetAll } from '../validations/user.validation';

const router = Router();

router.post('/', validateCreateUser, userController.create);

// Rutas administrativas
router.get('/', validateGetAll, userController.getAll);
router.get('/:id', validateGetById, userController.getById);
router.patch('/:id/status', validateUpdateStatus, userController.updateStatus);


export default router;
