import { Router } from 'express';
import locationController from '../controllers/location.controller';
import { validateCreateLocation, validateUpdateLocation, validateId } from '../validations/location.validation';

const router = Router();

router.post('/', validateCreateLocation, locationController.create);
router.get('/', locationController.getAll);
router.get('/:id', validateId, locationController.getOne);
router.patch('/:id', validateUpdateLocation, locationController.update);
router.delete('/:id', validateId, locationController.delete);

export default router;
