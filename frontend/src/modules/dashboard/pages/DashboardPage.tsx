import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboard.service';
import { KpiCard } from '../components/KpiCard';
import { Activity, Users, AlertTriangle, TrendingUp, Briefcase, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button'; // Assuming we have this
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const DashboardPage = () => {
    const [kpi, setKpi] = useState<any>(null);
    const [activity, setActivity] = useState<any>(null);
    const [alerts, setAlerts] = useState<any[]>([]);
    const [trends, setTrends] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [kpiData, activityData, alertsData, trendsData] = await Promise.all([
                    dashboardService.getKpiSummary(),
                    dashboardService.getRecentActivity(),
                    dashboardService.getAlerts(),
                    dashboardService.getTrends('7d')
                ]);
                setKpi(kpiData);
                setActivity(activityData);
                setAlerts(alertsData);
                setTrends(trendsData);
            } catch (error) {
                console.error("Dashboard fetch error", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) return <div className="p-8">Cargando dashboard...</div>;
    if (!kpi) return <div className="p-8">Error al cargar datos.</div>;

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            <h1 className="text-3xl font-bold tracking-tight">Torre de Control</h1>

            {/* 1. KPIs OPERATIVOS */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    title="Pedidos Hoy"
                    value={kpi.requests.today}
                    description={`+${kpi.requests.last7Days} últimos 7 días`}
                    icon={<Activity className="h-4 w-4" />}
                />
                <KpiCard
                    title="Tasa de Asignación"
                    value={`${((kpi.funnel.assigned / (kpi.funnel.created || 1)) * 100).toFixed(0)}%`}
                    description={`${kpi.funnel.assigned} asignados de ${kpi.funnel.created}`}
                    icon={<Users className="h-4 w-4" />}
                />
                <KpiCard
                    title="Profesionales Activos"
                    value={kpi.professionals.active}
                    description={`${kpi.professionals.pending} pendientes de habilitación`}
                    icon={<Briefcase className="h-4 w-4" />}
                />
                <KpiCard
                    title="Pedidos Finalizados"
                    value={kpi.funnel.completed}
                    description={`${kpi.funnel.confirmedByUser} confirmados por usuario`}
                    icon={<CheckCircle className="h-4 w-4" />}
                />
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">

                {/* 2. ALERTAS Y RIESGOS (Columna ancha) */}
                <Card className="col-span-4 border-l-4 border-l-yellow-400">
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <AlertTriangle className="mr-2 h-5 w-5 text-yellow-600" />
                            Alertas y Atención Requerida
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {alerts.length === 0 ? (
                            <p className="text-muted-foreground">¡Todo en orden! No hay alertas activas.</p>
                        ) : (
                            <div className="space-y-4">
                                {alerts.map((alert, idx) => (
                                    <div key={idx} className="flex items-start justify-between bg-yellow-50 p-3 rounded-md">
                                        <div>
                                            <p className="text-sm font-medium text-yellow-900">{alert.message}</p>
                                        </div>
                                        {alert.link && (
                                            <Link to={alert.link} className="text-xs text-blue-600 hover:underline">
                                                Resolver &rarr;
                                            </Link>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 3. TENDENCIAS (Columna central) */}
                <Card className="col-span-3">
                    <CardHeader>
                        <CardTitle className="flex items-center">
                            <TrendingUp className="mr-2 h-5 w-5" />
                            Tendencia de Pedidos (7 días)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                        {trends.length > 0 ? (
                            <div className="w-full h-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={trends}>
                                        <XAxis
                                            dataKey="date"
                                            tickFormatter={(val) => new Date(val).toLocaleDateString(undefined, { weekday: 'short' })}
                                            fontSize={12}
                                        />
                                        <YAxis fontSize={12} allowDecimals={false} />
                                        <Tooltip
                                            labelFormatter={(val) => new Date(val).toLocaleDateString()}
                                            contentStyle={{ borderRadius: '8px' }}
                                        />
                                        <Bar dataKey="count" fill="#0f172a" radius={[4, 4, 0, 0]} name="Pedidos" />
                                        <Bar dataKey="failed" fill="#ef4444" radius={[4, 4, 0, 0]} name="No Cumplidos" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground">
                                Sin datos suficientes
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 4. ACCESOS RÁPIDOS Y ACTIVIDAD (Columna derecha) */}
                <div className="col-span-4 lg:col-span-4 space-y-4">
                    {/* Accesos Rápidos */}
                    <div className="grid grid-cols-2 gap-4">
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center" asChild>
                            <Link to="/professionals?status=pendiente">
                                <Briefcase className="h-6 w-6 mb-2 text-blue-600" />
                                Habilitar Profesionales
                            </Link>
                        </Button>
                        <Button variant="outline" className="h-20 flex flex-col items-center justify-center" asChild>
                            <Link to="/dashboard/failed-requests">
                                <AlertTriangle className="h-6 w-6 mb-2 text-red-600" />
                                Pedidos con Incumplimientos
                            </Link>
                        </Button>
                    </div>

                    {/* Actividad Reciente */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Última Actividad</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {activity.latestRequests.map((req: any) => (
                                    <div key={req.id} className="flex items-center justify-between border-b pb-2 last:border-0 last:pb-0">
                                        <div className="space-y-1">
                                            <p className="text-sm font-medium leading-none">
                                                {req.category?.name}
                                            </p>
                                            <div className="flex items-center text-xs text-muted-foreground">
                                                <span>{req.user?.firstName}</span>
                                                <span className="mx-1">•</span>
                                                <span>{new Date(req.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <div className={`text-xs px-2 py-1 rounded font-medium ${req.status === 'finalizado' ? 'bg-green-100 text-green-700' :
                                                req.status === 'asignado' ? 'bg-blue-100 text-blue-700' :
                                                    'bg-gray-100 text-gray-700'
                                                }`}>
                                                {req.status}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};
