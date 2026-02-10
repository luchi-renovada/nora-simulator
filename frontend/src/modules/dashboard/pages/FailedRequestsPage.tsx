import React, { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboard.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; // Si existen en components/ui
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle, Ban, ArrowLeft } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge'; // Si existe

export const FailedRequestsPage = () => {
    const navigate = useNavigate();
    const [requests, setRequests] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Filters
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const fetchRequests = async () => {
        setLoading(true);
        try {
            const data = await dashboardService.getFailedRequests({
                page,
                professionalName: search,
                status: statusFilter === 'all' ? undefined : statusFilter
            });
            setRequests(data.data);
            setTotalPages(data.meta.lastPage);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [page, search, statusFilter]);

    return (
        <div className="p-8 space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center space-x-4">
                <Button variant="outline" size="icon" onClick={() => navigate('/dashboard')}>
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h1 className="text-3xl font-bold tracking-tight text-red-700">Pedidos con Incumplimientos</h1>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Monitoreo de Calidad</CardTitle>
                        <div className="flex space-x-2">
                            <Input
                                placeholder="Buscar profesional..."
                                className="w-[200px]"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            {/* Simple select mockup if component not available, otherwise use shadcn Select */}
                            <select
                                className="border rounded px-3 py-1 text-sm bg-background"
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="all">Todos los estados</option>
                                <option value="activo">Activos</option>
                                <option value="suspendido">Suspendidos</option>
                            </select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>ID</TableHead>
                                <TableHead>Fecha</TableHead>
                                <TableHead>Usuario</TableHead>
                                <TableHead>Profesional</TableHead>
                                <TableHead>Rubro/Zona</TableHead>
                                <TableHead className="text-center">Reincidencia</TableHead>
                                <TableHead>Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8">Cargando...</TableCell>
                                </TableRow>
                            ) : requests.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">No se encontraron pedidos incumplidos.</TableCell>
                                </TableRow>
                            ) : (
                                requests.map(req => (
                                    <TableRow key={req.id}>
                                        <TableCell className="font-mono text-xs">{req.id.slice(-6)}</TableCell>
                                        <TableCell>{new Date(req.createdAt).toLocaleDateString()}</TableCell>
                                        <TableCell>
                                            <div className="font-medium">{req.user?.firstName || 'Usuario'}</div>
                                            <div className="text-xs text-muted-foreground">{req.user?.phone}</div>
                                        </TableCell>
                                        <TableCell>
                                            {req.professional ? (
                                                <>
                                                    <div className="font-medium">{req.professional.firstName} {req.professional.lastName}</div>
                                                    <div className="flex items-center space-x-2 mt-1">
                                                        <span className={`text-[10px] uppercase font-bold px-1 py-0.5 rounded ${req.professional.status === 'activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                            {req.professional.status}
                                                        </span>
                                                    </div>
                                                </>
                                            ) : (
                                                <span className="text-muted-foreground italic">Sin asignar</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm">{req.category?.name}</div>
                                            <div className="text-xs text-muted-foreground">{req.location?.name}</div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            {req.reincidenceCount > 1 && (
                                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800">
                                                    <AlertCircle className="w-3 h-3 mr-1" />
                                                    {req.reincidenceCount}
                                                </span>
                                            )}
                                            {req.reincidenceCount <= 1 && (
                                                <span className="text-gray-500 text-xs">1</span>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex space-x-2">
                                                {req.professional && (
                                                    <Link to={`/professionals/${req.professional.id}`}>
                                                        <Button variant="ghost" size="sm">Ver Perfil</Button>
                                                    </Link>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>

                    <div className="flex justify-between items-center mt-4">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                        >
                            Anterior
                        </Button>
                        <span className="text-xs text-muted-foreground">Página {page} de {totalPages}</span>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page >= totalPages}
                            onClick={() => setPage(page + 1)}
                        >
                            Siguiente
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
