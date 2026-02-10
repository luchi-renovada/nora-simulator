import { Router } from 'express';
import requestRoutes from '../modules/request/routes/request.routes';
import professionalRoutes from '../modules/professional/routes/professional.routes';
import requestEventRoutes from '../modules/request-event/routes/request-event.routes';
import feedbackRoutes from '../modules/feedback/routes/feedback.routes';
import membershipRoutes from '../modules/membership/routes/membership.routes';
import accessTokenRoutes from '../modules/access-token/routes/access-token.routes';

import userRoutes from '../modules/user/routes/user.routes';
import nlpRoutes from '../modules/nlp/routes/nlp.routes';
import botRoutes from '../modules/bot/routes/bot.routes';
import locationRoutes from '../modules/location/routes/location.routes';
import categoryRoutes from '../modules/category/routes/category.routes';
import authRoutes from '../modules/auth/routes/auth.routes';
import dashboardRoutes from '../modules/dashboard/routes/dashboard.routes';

const router = Router();

router.use('/request', requestRoutes);
router.use('/professional', professionalRoutes);
router.use('/request-event', requestEventRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/membership', membershipRoutes);
router.use('/access-token', accessTokenRoutes);
router.use('/user', userRoutes);
router.use('/nlp', nlpRoutes);
router.use('/bot', botRoutes);
router.use('/location', locationRoutes);
router.use('/category', categoryRoutes);
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);

export default router;
