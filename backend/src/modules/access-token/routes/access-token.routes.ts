import { Router } from 'express';
import accessTokenController from '../controllers/access-token.controller';
import { validateRequestToken, validateTokenParam, validateGenerateToken } from '../validations/access-token.validation';

const router = Router();

router.post('/request', validateRequestToken, accessTokenController.requestToken);
router.post('/', validateGenerateToken, accessTokenController.generateToken);
router.post('/validate', validateTokenParam, accessTokenController.validateToken);

export default router;
