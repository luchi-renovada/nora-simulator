import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Filter, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { categoryService } from '../../modules/category/services/category.service';
import { locationService } from '../../modules/location/services/location.service';
import type { Category } from '../../modules/category/types/category.types';
import type { Location } from '../../modules/location/types/location.types';

export interface FilterState {
    search?: string;
    status?: string;
    categoryId?: string;
    locationId?: string;
    fromDate?: Date;
    toDate?: Date;
}

interface FilterBarProps {
    onFilterChange: (filters: FilterState) => void;
    showCategory?: boolean;
    showLocation?: boolean;
    statusOptions?: { value: string; label: string }[];
}

export const FilterBar: React.FC<FilterBarProps> = ({
    onFilterChange,
    showCategory = false,
    showLocation = false,
    statusOptions = [
        { value: 'todos', label: 'Todos' },
        { value: 'activo', label: 'Activo' },
        { value: 'pendiente', label: 'Pendiente' },
        { value: 'suspendido', label: 'Suspendido' }
    ]
}) => {
    const [filters, setFilters] = useState<FilterState>({});
    const [categories, setCategories] = useState<Category[]>([]);
    const [locations, setLocations] = useState<Location[]>([]);

    useEffect(() => {
        if (showCategory) {
            categoryService.getCategories().then(setCategories);
        }
        if (showLocation) {
            locationService.getLocations().then(setLocations);
        }
    }, [showCategory, showLocation]);

    const handleChange = (key: keyof FilterState, value: any) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    };

    const clearFilters = () => {
        setFilters({});
        onFilterChange({});
    };

    return (
        <div className="flex flex-col gap-4 p-4 bg-gray-50 rounded-lg border">
            <div className="flex flex-wrap gap-4 items-center">

                {/* Search */}
                <div className="w-full md:w-64">
                    <Input
                        placeholder="Buscar..."
                        value={filters.search || ''}
                        onChange={(e) => handleChange('search', e.target.value)}
                    />
                </div>

                {/* Status */}
                <Select
                    value={filters.status || 'todos'}
                    onValueChange={(val) => handleChange('status', val)}
                >
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Estado" />
                    </SelectTrigger>
                    <SelectContent>
                        {statusOptions.map(opt => (
                            <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Category (Optional) */}
                {showCategory && (
                    <Select
                        value={filters.categoryId || 'todos'}
                        onValueChange={(val) => handleChange('categoryId', val)}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Rubro" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todos los rubros</SelectItem>
                            {categories.map(cat => (
                                <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {/* Location (Optional) */}
                {showLocation && (
                    <Select
                        value={filters.locationId || 'todos'}
                        onValueChange={(val) => handleChange('locationId', val)}
                    >
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Zona" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="todos">Todas las zonas</SelectItem>
                            {locations.map(loc => (
                                <SelectItem key={loc.id} value={loc.id}>{loc.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}

                {/* Date Range - From */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                                "w-[180px] justify-start text-left font-normal",
                                !filters.fromDate && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filters.fromDate ? format(filters.fromDate, "PPP") : <span>Desde fecha</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={filters.fromDate}
                            onSelect={(date) => handleChange('fromDate', date)}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>

                {/* Date Range - To */}
                <Popover>
                    <PopoverTrigger asChild>
                        <Button
                            variant={"outline"}
                            className={cn(
                                "w-[180px] justify-start text-left font-normal",
                                !filters.toDate && "text-muted-foreground"
                            )}
                        >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filters.toDate ? format(filters.toDate, "PPP") : <span>Hasta fecha</span>}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                        <Calendar
                            mode="single"
                            selected={filters.toDate}
                            onSelect={(date) => handleChange('toDate', date)}
                            initialFocus
                        />
                    </PopoverContent>
                </Popover>

                {/* Clear */}
                <Button variant="ghost" size="icon" onClick={clearFilters} title="Limpiar filtros">
                    <X className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
};
