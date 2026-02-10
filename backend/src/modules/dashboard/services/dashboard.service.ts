import prisma from '../../../lib/prisma';
import { subDays, startOfDay, startOfWeek, subMonths } from 'date-fns';

export class DashboardService {

    // 1. KPI SUMMARY
    async getKpiSummary() {
        const today = startOfDay(new Date());
        const last7Days = subDays(today, 7);

        const [
            requestsToday,
            requestsLast7d,
            totalRequests,
            assigned,
            accepted,
            completed,
            failed,
            confirmedByUser,
            prosActive,
            prosPending,
            prosSuspended
        ] = await Promise.all([
            prisma.request.count({ where: { createdAt: { gte: today } } }),
            prisma.request.count({ where: { createdAt: { gte: last7Days } } }),
            prisma.request.count(),
            prisma.request.count({ where: { status: 'asignado' } }),
            prisma.request.count({ where: { status: 'aceptado' } }),
            prisma.request.count({ where: { status: 'finalizado' } }),
            prisma.request.count({ where: { status: 'no_cumplido' } }),
            prisma.feedback.count({ where: { workCompleted: true } }),
            prisma.professional.count({ where: { status: 'activo' } }),
            prisma.professional.count({ where: { status: 'pendiente' } }),
            prisma.professional.count({ where: { status: 'suspendido' } }),
        ]);

        return {
            requests: {
                today: requestsToday,
                last7Days: requestsLast7d,
                total: totalRequests
            },
            funnel: {
                created: totalRequests,
                assigned,
                accepted,
                completed,
                failed,
                confirmedByUser
            },
            professionals: {
                active: prosActive,
                pending: prosPending,
                suspended: prosSuspended
            }
        };
    }

    // 2. RECENT ACTIVITY
    async getRecentActivity() {
        // Ultimos 5 pedidos
        const latestRequests = await prisma.request.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            include: {
                category: { select: { name: true } },
                professional: { select: { firstName: true, lastName: true } },
                user: { select: { firstName: true, phone: true } }
            }
        });

        // Ultimos 5 profesionales registrados
        const newPros = await prisma.professional.findMany({
            take: 5,
            orderBy: { createdAt: 'desc' },
            select: { id: true, firstName: true, lastName: true, status: true, createdAt: true }
        });

        return {
            latestRequests,
            newProfessionals: newPros
        };
    }

    // 3. ALERTS & RISKS
    async getAlerts() {
        const last30Days = subDays(new Date(), 30);
        const alerts: any[] = [];

        // Alerta 1: Profesionales con incumplimientos recientes
        const failedRequests = await prisma.request.findMany({
            where: {
                status: 'no_cumplido',
                updatedAt: { gte: last30Days }
            },
            select: {
                professionalId: true,
                professional: { select: { firstName: true, lastName: true } }
            }
        });

        // Agrupar por profesional
        const failedMap = new Map();
        failedRequests.forEach(r => {
            if (!r.professionalId) return;
            const count = failedMap.get(r.professionalId)?.count || 0;
            failedMap.set(r.professionalId, { count: count + 1, name: `${r.professional?.firstName} ${r.professional?.lastName}` });
        });

        failedMap.forEach((val, key) => {
            alerts.push({
                type: 'risk',
                severity: 'high',
                message: `Profesional ${val.name} tiene ${val.count} pedido(s) incumplido(s) recientemente.`,
                entityId: key,
                entityType: 'professional'
            });
        });

        // Alerta 2: Zonas desatendidas (Pedidos creados > 24hs sin asignar)
        // Simplificado: Buscamos pedidos 'creado' viejos
        const yesterday = subDays(new Date(), 1);
        const unassignedOld = await prisma.request.findMany({
            where: {
                status: 'creado',
                createdAt: { lte: yesterday }
            },
            include: { location: true }
        });

        if (unassignedOld.length > 0) {
            alerts.push({
                type: 'operational',
                severity: 'medium',
                message: `${unassignedOld.length} pedidos sin asignar desde hace más de 24hs.`,
                link: '/requests?status=creado'
            });
        }

        // Alerta 3: Profesionales pendientes de habilitación
        const pendingProsCount = await prisma.professional.count({ where: { status: 'pendiente' } });
        if (pendingProsCount > 0) {
            alerts.push({
                type: 'action',
                severity: 'low',
                message: `${pendingProsCount} profesionales esperan habilitación.`,
                link: '/professionals?status=pendiente'
            });
        }

        return alerts;
    }

    // 4. FAILED REQUESTS (Pedidos no cumplidos)
    async getFailedRequests(params: {
        page?: number;
        perPage?: number;
        professionalName?: string;
        categoryId?: string;
        locationId?: string;
        status?: string; // profesional status
        startDate?: Date;
        endDate?: Date;
    }) {
        const page = params.page || 1;
        const perPage = params.perPage || 30;
        const skip = (page - 1) * perPage;

        const where: any = {
            OR: [
                { status: 'no_cumplido' },
                { feedback: { workCompleted: false } }
            ]
        };

        if (params.professionalName) {
            where.professional = {
                OR: [
                    { firstName: { contains: params.professionalName, mode: 'insensitive' } },
                    { lastName: { contains: params.professionalName, mode: 'insensitive' } }
                ]
            };
        }

        if (params.categoryId) where.categoryId = params.categoryId;
        if (params.locationId) where.locationId = params.locationId;

        if (params.status) {
            where.professional = { ...where.professional, status: params.status };
        }

        if (params.startDate || params.endDate) {
            where.createdAt = {};
            if (params.startDate) where.createdAt.gte = params.startDate;
            if (params.endDate) where.createdAt.lte = params.endDate;
        }

        const [total, requests] = await Promise.all([
            prisma.request.count({ where }),
            prisma.request.findMany({
                where,
                skip,
                take: perPage,
                orderBy: { createdAt: 'desc' },
                include: {
                    user: { select: { firstName: true, phone: true } },
                    professional: { select: { id: true, firstName: true, lastName: true, phone: true, status: true } },
                    category: { select: { name: true } },
                    location: { select: { name: true } },
                    feedback: { select: { workCompleted: true, comment: true } }
                }
            })
        ]);

        // Calcular reincidencia (ultimos 90 dias) para los profesionales listados
        const recent90Days = subDays(new Date(), 90);
        const uniqueProfIds = [...new Set(requests.map(r => r.professionalId).filter(Boolean))];

        const reincidenceMap = new Map<string, number>();

        if (uniqueProfIds.length > 0) {
            const groups = await prisma.request.groupBy({
                by: ['professionalId'],
                where: {
                    professionalId: { in: uniqueProfIds as string[] },
                    createdAt: { gte: recent90Days },
                    OR: [
                        { status: 'no_cumplido' },
                        { feedback: { workCompleted: false } }
                    ]
                },
                _count: {
                    professionalId: true
                }
            });

            groups.forEach(g => {
                if (g.professionalId) reincidenceMap.set(g.professionalId, g._count.professionalId);
            });
        }

        const data = requests.map(req => ({
            ...req,
            reincidenceCount: req.professionalId ? (reincidenceMap.get(req.professionalId) || 0) : 0
        }));

        return {
            data,
            meta: {
                total,
                page,
                lastPage: Math.ceil(total / perPage)
            }
        };
    }

    // 5. TRENDS (Graficos)
    async getTrends(period: '7d' | '30d' = '7d') {
        const days = period === '7d' ? 7 : 30;
        const startDate = subDays(new Date(), days);

        // Group by day is tricky in pure Prisma without Raw SQL depending on DB.
        // For simplicity/compatibility, we fetch relevant data and aggregate in JS. 
        // Or use groupBy if using recent Prisma versions, though grouping by date part is database specific.
        // Let's use JS aggregation for safety and speed of dev here.

        const requests = await prisma.request.findMany({
            where: { createdAt: { gte: startDate } },
            select: { createdAt: true, status: true }
        });

        // Prepare structure
        const trendData: Record<string, { date: string, count: number, failed: number }> = {};

        // Initialize days
        for (let i = 0; i < days; i++) {
            const d = subDays(new Date(), i);
            const key = d.toISOString().split('T')[0];
            trendData[key] = { date: key, count: 0, failed: 0 };
        }

        requests.forEach(r => {
            const key = r.createdAt.toISOString().split('T')[0];
            if (trendData[key]) {
                trendData[key].count += 1;
                if (r.status === 'no_cumplido') {
                    trendData[key].failed += 1;
                }
            }
        });

        return Object.values(trendData).sort((a, b) => a.date.localeCompare(b.date));
    }
}

export default new DashboardService();
