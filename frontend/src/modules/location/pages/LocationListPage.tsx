import { useState } from 'react';
import { useLocationList, useLocationMutations } from '../hooks/useLocation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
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
} from "@/components/ui/alert-dialog";
import { LocationFormDialog } from '../components/LocationFormDialog';
import type { Location } from '../types/location.types';

export const LocationListPage = () => {
    const { locations, loading, error, fetchLocations } = useLocationList();
    const { deleteLocation } = useLocationMutations(fetchLocations);
    const [search, setSearch] = useState('');
    const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setSearch(val);
        // Simple client-side filter or debounce fetch could be implemented.
        // For simplicity, we trigger fetch on blur or enter, OR implement direct fetch here with debounce.
        // Let's rely on simple filter or existing API search.
        fetchLocations(val);
    };

    const handleCreate = () => {
        setSelectedLocation(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (loc: Location) => {
        setSelectedLocation(loc);
        setIsDialogOpen(true);
    };



    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">Zonas</h1>
                <Button onClick={handleCreate}>Nueva Zona</Button>
            </div>

            <div className="flex items-center space-x-2">
                <Input
                    placeholder="Buscar zonas..."
                    value={search}
                    onChange={handleSearch}
                    className="max-w-sm"
                />
            </div>

            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Nombre</TableHead>
                            <TableHead>Descripción</TableHead>
                            <TableHead>Zona Padre</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {error && (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center text-red-500">
                                    Error: {error}
                                </TableCell>
                            </TableRow>
                        )}
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    Cargando...
                                </TableCell>
                            </TableRow>
                        ) : locations.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No se encontraron zonas.
                                </TableCell>
                            </TableRow>
                        ) : (
                            locations.map((loc) => (
                                <TableRow key={loc.id}>
                                    <TableCell className="font-medium">{loc.name}</TableCell>
                                    <TableCell>{loc.description || '-'}</TableCell>
                                    <TableCell>
                                        {loc.parent ? (
                                            <Badge variant="outline">{loc.parent.name}</Badge>
                                        ) : (
                                            <span className="text-muted-foreground italic">Raíz</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        <Button variant="ghost" size="sm" onClick={() => handleEdit(loc)}>
                                            Editar
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                                    Eliminar
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>¿Está seguro?</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        Esta acción eliminará la zona "{loc.name}". No se puede deshacer.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => deleteLocation(loc.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                                        Eliminar
                                                    </AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <LocationFormDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
                location={selectedLocation}
                otherLocations={locations}
                onSuccess={() => fetchLocations(search)}
            />
        </div>
    );
};
