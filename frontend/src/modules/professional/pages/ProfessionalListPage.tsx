import React, { useEffect, useState } from 'react';
import { useProfessionalList } from '../hooks/useProfessional';
import { Button } from '@/components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { FilterBar } from '@/components/common/FilterBar';

export const ProfessionalListPage = () => {
    const { professionals, total, loading, error, fetchProfessionals } = useProfessionalList();
    const [page, setPage] = useState(1);
    const limit = 10;
    const [filters, setFilters] = useState({});

    useEffect(() => {
        fetchProfessionals({ page, limit, ...filters });
    }, [fetchProfessionals, page, filters]);

    const handleFilterChange = (newFilters: any) => {
        setFilters(newFilters);
        setPage(1);
    };

    const totalPages = Math.ceil(total / limit);

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Profesionales</h1>
            </div>

            <FilterBar
                onFilterChange={handleFilterChange}
                showCategory={true}
                showLocation={true}
            />

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Teléfono</TableHead>
                            <TableHead>Rubro</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead>Registrado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    Cargando...
                                </TableCell>
                            </TableRow>
                        ) : professionals.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    No se encontraron profesionales.
                                </TableCell>
                            </TableRow>
                        ) : (
                            professionals.map((prof) => (
                                <TableRow key={prof.id}>
                                    <TableCell className="font-medium">{prof.firstName} {prof.lastName}</TableCell>
                                    <TableCell>{prof.phone}</TableCell>
                                    <TableCell>{prof.category?.name || 'Sin rubro'}</TableCell>
                                    <TableCell>
                                        <Badge variant={prof.status === 'activo' ? 'default' : 'secondary'}>
                                            {prof.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{new Date(prof.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link to={`/professionals/${prof.id}`}>Ver Detalle</Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <div className="flex items-center justify-end space-x-2 py-4">
                <div className="text-sm text-muted-foreground">
                    Página {page} de {totalPages || 1}
                </div>
                <div className="space-x-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        disabled={page === 1 || loading}
                    >
                        Anterior
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        disabled={page >= totalPages || loading}
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        </div>
    );
};
