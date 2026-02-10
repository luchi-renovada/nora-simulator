import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProfessionalDetail } from '../hooks/useProfessional';
import { professionalService } from '../services/professional.service';
import { requestService } from '../../request/services/request.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';

export const ProfessionalDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { professional, loading, error, refetch } = useProfessionalDetail(id!);
    const [actionLoading, setActionLoading] = React.useState<string | null>(null);

    const handleAction = async (requestId: string, action: 'aceptado' | 'rechazado') => {
        setActionLoading(requestId);
        try {
            await requestService.updateStatus(requestId, action);
            await refetch();
        } catch (e) {
            console.error(e);
            alert(`Error al realizar acción: ${action}`);
        } finally {
            setActionLoading(null);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        try {
            if (!professional) return;
            await professionalService.updateProfessionalStatus(professional.id, newStatus);
            await refetch();
        } catch (err) {
            alert('Error al actualizar estado');
        }
    };

    if (loading) return <div className="p-10">Cargando...</div>;
    if (error || !professional) return <div className="p-10 text-red-500">Error: {error || 'Profesional no encontrado'}</div>;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link to="/professionals">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <h1 className="text-2xl font-bold tracking-tight">Detalle del Profesional</h1>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Información Personal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">Nombre Completo</span>
                            <p className="text-lg">{professional.firstName} {professional.lastName}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">Teléfono</span>
                            <p className="text-lg">{professional.phone}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">Rubro</span>
                            <p className="text-lg">{professional.category?.name || 'Sin asignar'}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">ID</span>
                            <p className="text-sm font-mono text-muted-foreground">{professional.id}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Estado y Gestión</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">Estado Actual</span>
                            <Badge variant={professional.status === 'activo' ? 'default' : 'secondary'} className="text-base px-4 py-1">
                                {professional.status.toUpperCase()}
                            </Badge>
                        </div>

                        <div className="pt-4 border-t space-y-2">
                            <p className="text-sm text-muted-foreground mb-4">
                                Cambiar Estado
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => handleStatusChange('activo')}
                                    disabled={professional.status === 'activo'}
                                >
                                    Activar
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => handleStatusChange('pendiente')}
                                    disabled={professional.status === 'pendiente'}
                                >
                                    Pendiente
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={() => handleStatusChange('suspendido')}
                                    disabled={professional.status === 'suspendido'}
                                >
                                    Suspender
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Zonas de Cobertura</CardTitle>
                </CardHeader>
                <CardContent>
                    {!professional.locations || professional.locations.length === 0 ? (
                        <div className="text-center py-6 text-muted-foreground">
                            Este profesional no tiene zonas asignadas.
                        </div>
                    ) : (
                        <div className="flex flex-wrap gap-2">
                            {professional.locations.map((loc) => (
                                <Badge key={loc.location.id} variant="secondary">
                                    {loc.location.name}
                                </Badge>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card className="col-span-1 md:col-span-2">
                <CardHeader>
                    <CardTitle>Historial de Pedidos Recibidos</CardTitle>
                </CardHeader>
                <CardContent>
                    {(() => {
                        // Merge current requests with historical rejections
                        const currentRequests = professional.requests || [];
                        const rejectedEvents = (professional.requestEvents || []).map((e: any) => ({
                            ...e.request,
                            id: e.request.id, // Ensure ID mismatch doesn't happen
                            createdAt: e.createdAt, // Use event date as interaction date
                            status: 'rechazado' // Force display status
                        }));

                        // Deduplicate by ID favoring current status if exists (though unlikely to overlap if rejected)
                        // Actually, if a pro rejected a request, they are NO LONGER the assigned pro, so it won't be in currentRequests.
                        const allInteractions = [...currentRequests, ...rejectedEvents]
                            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

                        if (allInteractions.length === 0) {
                            return (
                                <div className="text-center py-6 text-muted-foreground">
                                    Este profesional no ha recibido pedidos aún.
                                </div>
                            );
                        }

                        return (
                            <div className="relative w-full overflow-auto">
                                <table className="w-full caption-bottom text-sm text-left">
                                    <thead className="[&_tr]:border-b">
                                        <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Fecha</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Cliente</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Zona</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Descripción</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Estado</th>
                                            <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="[&_tr:last-child]:border-0">
                                        {allInteractions.map((req) => (
                                            <tr key={req.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                                <td className="p-4 align-middle">
                                                    {new Date(req.createdAt).toLocaleDateString()}
                                                </td>
                                                <td className="p-4 align-middle">
                                                    {req.user?.firstName || req.user?.phone || '-'}
                                                </td>
                                                <td className="p-4 align-middle">
                                                    {req.location?.name || '-'}
                                                </td>
                                                <td className="p-4 align-middle max-w-md truncate" title={req.description}>
                                                    {req.description}
                                                </td>
                                                <td className="p-4 align-middle">
                                                    <Badge variant={
                                                        req.status === 'finalizado' ? 'default' :
                                                            req.status === 'sin_respuesta' ? 'destructive' :
                                                                req.status === 'rechazado' ? 'destructive' : // Visual style for rejected
                                                                    'secondary'
                                                    }>
                                                        {req.status.toUpperCase()}
                                                    </Badge>
                                                </td>
                                                <td className="p-4 align-middle text-right flex justify-end gap-2">
                                                    {req.status === 'asignado' && (
                                                        <>
                                                            <Button
                                                                size="sm"
                                                                variant="default"
                                                                className="bg-green-600 hover:bg-green-700"
                                                                disabled={actionLoading === req.id}
                                                                onClick={() => handleAction(req.id, 'aceptado')}
                                                            >
                                                                {actionLoading === req.id ? '...' : 'Aceptar'}
                                                            </Button>
                                                            <Button
                                                                size="sm"
                                                                variant="destructive"
                                                                disabled={actionLoading === req.id}
                                                                onClick={() => handleAction(req.id, 'rechazado')}
                                                            >
                                                                {actionLoading === req.id ? '...' : 'Rechazar'}
                                                            </Button>
                                                        </>
                                                    )}
                                                    {req.status === 'rechazado' && (
                                                        <span className="text-muted-foreground text-xs italic">
                                                            Rechazado por el profesional
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        );
                    })()}
                </CardContent>
            </Card>
        </div >
    );
};
