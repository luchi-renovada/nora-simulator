import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import type { Location, CreateLocationDto, UpdateLocationDto } from "../types/location.types";
import { useLocationMutations } from "../hooks/useLocation";

interface LocationFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    location?: Location | null; // If present, edit mode
    otherLocations?: Location[]; // For parent selector
    onSuccess?: () => void;
}

export function LocationFormDialog({
    open,
    onOpenChange,
    location,
    otherLocations = [],
    onSuccess,
}: LocationFormDialogProps) {
    const isEdit = !!location;
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [parentId, setParentId] = useState<string | null>(null);

    const { createLocation, updateLocation, loading, error } = useLocationMutations(() => {
        onOpenChange(false);
        if (onSuccess) onSuccess();
    });

    useEffect(() => {
        if (open) {
            if (location) {
                setName(location.name);
                setDescription(location.description || "");
                setParentId(location.parentId || "none");
            } else {
                setName("");
                setDescription("");
                setParentId("none");
            }
        }
    }, [open, location]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            name,
            description: description || undefined,
            parentId: parentId === "none" ? null : parentId,
        };

        if (isEdit && location) {
            await updateLocation(location.id, payload as UpdateLocationDto);
        } else {
            await createLocation(payload as CreateLocationDto);
        }
    };

    const availableParents = otherLocations.filter(
        (l) => l.id !== location?.id // Avoid self-referencing in edit
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Editar Zona" : "Nueva Zona"}</DialogTitle>
                    <DialogDescription>
                        Complete la información de la zona.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4 py-4">
                        {error && (
                            <div className="text-sm text-destructive font-medium">{error}</div>
                        )}
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                                Nombre
                            </Label>
                            <Input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="col-span-3"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="description" className="text-right">
                                Descripción
                            </Label>
                            <Input
                                id="description"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="col-span-3"
                            />
                        </div>
                        <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="parent" className="text-right">
                                Zona Padre
                            </Label>
                            <div className="col-span-3">
                                <Select
                                    value={parentId || "none"}
                                    onValueChange={(val) => setParentId(val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Seleccione zona padre" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">Ninguna (Raíz)</SelectItem>
                                        {availableParents.map((loc) => (
                                            <SelectItem key={loc.id} value={loc.id}>
                                                {loc.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading ? "Guardando..." : "Guardar"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
