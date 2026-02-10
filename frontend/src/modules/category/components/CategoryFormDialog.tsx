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
import type { Category, CreateCategoryDto, UpdateCategoryDto } from "../types/category.types";
import { useCategoryMutations } from "../hooks/useCategory";

interface CategoryFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    category?: Category | null; // If present, edit mode
    onSuccess?: () => void;
}

export function CategoryFormDialog({
    open,
    onOpenChange,
    category,
    onSuccess,
}: CategoryFormDialogProps) {
    const isEdit = !!category;
    const [name, setName] = useState("");

    const { createCategory, updateCategory, loading, error } = useCategoryMutations(() => {
        onOpenChange(false);
        if (onSuccess) onSuccess();
    });

    useEffect(() => {
        if (open) {
            if (category) {
                setName(category.name);
            } else {
                setName("");
            }
        }
    }, [open, category]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { name };

        if (isEdit && category) {
            await updateCategory(category.id, payload as UpdateCategoryDto);
        } else {
            await createCategory(payload as CreateCategoryDto);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{isEdit ? "Editar Rubro" : "Nuevo Rubro"}</DialogTitle>
                    <DialogDescription>
                        Ingrese el nombre del rubro.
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
