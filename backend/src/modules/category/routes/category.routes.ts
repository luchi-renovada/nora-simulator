import { Router } from 'express';
import categoryController from '../controllers/category.controller';
import { validateCreateCategory, validateUpdateCategory, validateId } from '../validations/category.validation';

const router = Router();

router.post('/', validateCreateCategory, categoryController.create);
router.get('/', categoryController.getAll);
router.get('/:id', validateId, categoryController.getOne);
router.patch('/:id', validateUpdateCategory, categoryController.update);
router.delete('/:id', validateId, categoryController.delete);

export default router;
