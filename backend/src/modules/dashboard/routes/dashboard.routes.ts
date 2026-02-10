import { Router } from 'express';
import dashboardController from '../controllers/dashboard.controller';
import { authenticateToken, requireAdmin } from '../../auth/middleware/auth.middleware';

const router = Router();

// Todas las rutas de dashboard requieren ser Admin
router.use(authenticateToken, requireAdmin);

router.get('/kpi-summary', dashboardController.getKpiSummary);
router.get('/recent-activity', dashboardController.getRecentActivity);
router.get('/alerts', dashboardController.getAlerts);
router.get('/trends', dashboardController.getTrends);
router.get('/failed-requests', dashboardController.getFailedRequests);

export default router;
