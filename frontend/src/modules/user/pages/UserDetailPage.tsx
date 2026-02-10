import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useUserDetail } from '../hooks/useUser';
import { userService } from '../services/user.service';
import { requestService } from '../../request/services/request.service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { ArrowLeft } from 'lucide-react';

export const UserDetailPage = () => {
    const { id } = useParams<{ id: string }>();
    const { user, loading, error, refetch } = useUserDetail(id!);
    const [actionLoading, setActionLoading] = React.useState<string | null>(null);

    const handleAction = async (requestId: string, action: 'aceptado' | 'rechazado' | 'finalizado') => {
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

    if (loading) return <div className="p-10">Cargando...</div>;
    if (error || !user) return <div className="p-10 text-red-500">Error: {error || 'Usuario no encontrado'}</div>;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center space-x-4">
                <Button variant="ghost" size="icon" asChild>
                    <Link to="/users">
                        <ArrowLeft className="h-4 w-4" />
                    </Link>
                </Button>
                <h1 className="text-2xl font-bold tracking-tight">Detalle de Usuario</h1>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Información Personal</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">Nombre</span>
                            <p className="text-lg">{user.firstName || 'Sin nombre'}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">Teléfono</span>
                            <p className="text-lg">{user.phone}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">ID</span>
                            <p className="text-sm font-mono text-muted-foreground">{user.id}</p>
                        </div>
                        <div>
                            <span className="text-sm font-medium text-muted-foreground">Fecha de Registro</span>
                            <p>{new Date(user.createdAt).toLocaleString()}</p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Estado de Cuenta</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-medium text-muted-foreground">Estado Actual</span>
                            <Badge variant={user.status === 'activo' ? 'default' : 'secondary'} className="text-base px-4 py-1">
                                {user.status.toUpperCase()}
                            </Badge>
                        </div>

                        <div className="pt-4 border-t">
                            <p className="text-sm text-muted-foreground mb-4">
                                Acciones de administración
                            </p>
                            <Button variant="outline" className="w-full" disabled title="Funcionalidad pendiente en backend (PATCH)">
                                Cambiar Estado (Pendiente Backend)
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Historial de Pedidos</CardTitle>
                </CardHeader>
                <CardContent>
                    {!user.requests || user.requests.length === 0 ? (
                        <div className="text-center py-6 text-muted-foreground">
                            Este usuario no ha realizado pedidos aún.
                        </div>
                    ) : (
                        <div className="relative w-full overflow-auto">
                            <table className="w-full caption-bottom text-sm text-left">
                                <thead className="[&_tr]:border-b">
                                    <tr className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Fecha</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Zona</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Rubro</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Descripción</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Profesional</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Estado</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground">Evaluación</th>
                                        <th className="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="[&_tr:last-child]:border-0">
                                    {user.requests.map((req) => (
                                        <tr key={req.id} className="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                            <td className="p-4 align-middle">
                                                {new Date(req.createdAt).toLocaleDateString()}
                                            </td>
                                            <td className="p-4 align-middle">
                                                {req.location?.name || '-'}
                                            </td>
                                            <td className="p-4 align-middle">
                                                {req.category?.name || '-'}
                                            </td>
                                            <td className="p-4 align-middle max-w-md truncate" title={req.description}>
                                                {req.description}
                                            </td>
                                            <td className="p-4 align-middle">
                                                {req.professional ? `${req.professional.firstName} ${req.professional.lastName}` : '-'}
                                            </td>
                                            <td className="p-4 align-middle">
                                                <Badge variant={
                                                    req.status === 'finalizado' ? 'default' :
                                                        req.status === 'sin_respuesta' ? 'destructive' :
                                                            'secondary'
                                                }>
                                                    {req.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4 align-middle">
                                                {req.feedback ? (
                                                    <div className="flex flex-col space-y-1 text-xs">
                                                        <span title="¿Trabajo realizado?">
                                                            Trabajo: {req.feedback.workCompleted ? '✅' : '❌'}
                                                        </span>
                                                        <span title="¿Recomendado?">
                                                            Recomienda: {req.feedback.recommended ? '👍' : '👎'}
                                                        </span>
                                                        {req.feedback.comment && (
                                                            <span className="text-muted-foreground truncate max-w-[100px]" title={req.feedback.comment}>
                                                                "{req.feedback.comment}"
                                                            </span>
                                                        )}
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground text-xs">-</span>
                                                )}
                                            </td>
                                            <td className="p-4 align-middle text-right flex justify-end gap-2">
                                                {req.status === 'asignado' && (
                                                    <span className="text-muted-foreground text-xs italic">Esperando respuesta del profesional</span>
                                                )}
                                                {req.status === 'aceptado' && (
                                                    <AlertDialog>
                                                        <AlertDialogTrigger asChild>
                                                            <Button size="sm" variant="outline">Finalizar</Button>
                                                        </AlertDialogTrigger>
                                                        <AlertDialogContent>
                                                            <AlertDialogHeader>
                                                                <AlertDialogTitle>¿Confirmar finalización?</AlertDialogTitle>
                                                                <AlertDialogDescription>
                                                                    Esta acción marcará el pedido como finalizado. No se puede deshacer.
                                                                </AlertDialogDescription>
                                                            </AlertDialogHeader>
                                                            <AlertDialogFooter>
                                                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                                <AlertDialogAction onClick={() => handleAction(req.id, 'finalizado')}>
                                                                    Confirmar
                                                                </AlertDialogAction>
                                                            </AlertDialogFooter>
                                                        </AlertDialogContent>
                                                    </AlertDialog>
                                                )}
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div >
    );
};
