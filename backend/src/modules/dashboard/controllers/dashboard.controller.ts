import { Request, Response } from 'express';
import dashboardService from '../services/dashboard.service';

class DashboardController {
    async getKpiSummary(req: Request, res: Response) {
        try {
            const data = await dashboardService.getKpiSummary();
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error obteniendo KPIs' });
        }
    }

    async getRecentActivity(req: Request, res: Response) {
        try {
            const data = await dashboardService.getRecentActivity();
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error obteniendo actividad reciente' });
        }
    }

    async getAlerts(req: Request, res: Response) {
        try {
            const data = await dashboardService.getAlerts();
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error obteniendo alertas' });
        }
    }

    async getTrends(req: Request, res: Response) {
        try {
            const period = req.query.period as '7d' | '30d' || '7d';
            const data = await dashboardService.getTrends(period);
            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error obteniendo tendencias' });
        }
    }

    async getFailedRequests(req: Request, res: Response) {
        try {
            const { page, professionalName, categoryId, locationId, status, startDate, endDate } = req.query;

            const data = await dashboardService.getFailedRequests({
                page: Number(page) || 1,
                professionalName: professionalName as string,
                categoryId: categoryId as string,
                locationId: locationId as string,
                status: status as string,
                startDate: startDate ? new Date(startDate as string) : undefined,
                endDate: endDate ? new Date(endDate as string) : undefined
            });

            res.json(data);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Error obteniendo pedidos incumplidos' });
        }
    }
}

export default new DashboardController();
