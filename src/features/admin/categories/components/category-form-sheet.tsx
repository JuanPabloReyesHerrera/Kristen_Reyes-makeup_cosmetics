"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { Switch } from "@/shared/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import { ImagePicker, type ImageDraft } from "@/shared/ui/image-picker";
import type { Category } from "@/shared/domain/types";
import type { CategoryInput } from "../core/categories-repository";

/** Valor del select para «sin categoría principal» (Radix no acepta ""). */
const NO_PARENT = "none";

interface CategoryFormSheetProps {
  open: boolean;
  category: Category | null; // null = crear
  categories: Category[];
  onOpenChange: (open: boolean) => void;
  /**
   * Devuelve el mensaje de error, o null si se guardó. `coverFile` es la foto
   * nueva elegida (se sube antes de guardar); sin ella se usa `input.cover`.
   */
  onSubmit: (input: CategoryInput, coverFile?: File) => Promise<string | null>;
}

export function CategoryFormSheet({
  open,
  category,
  categories,
  onOpenChange,
  onSubmit,
}: CategoryFormSheetProps) {
  // El padre cambia la `key` en cada apertura: los valores iniciales salen de aquí.
  const [name, setName] = useState(category?.name ?? "");
  const [parentId, setParentId] = useState(category?.parentId ?? NO_PARENT);
  const [description, setDescription] = useState(category?.description ?? "");
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [cover, setCover] = useState<ImageDraft>({ url: category?.cover ?? "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Solo dos niveles: el padre es una principal distinta de esta, y una
  // categoría con subcategorías no puede tener padre.
  const hasChildren = category ? categories.some((c) => c.parentId === category.id) : false;
  const parentOptions = categories
    .filter((c) => !c.parentId && c.id !== category?.id)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError("El nombre es obligatorio");
      return;
    }
    setSaving(true);
    const result = await onSubmit({
      name,
      parentId: parentId === NO_PARENT ? null : parentId,
      description: description || null,
      cover: cover.file ? null : cover.url || null,
      isActive,
    }, cover.file);
    setSaving(false);
    setError(result);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-heading text-xl">
            {category ? "Editar categoría" : "Nueva categoría"}
          </SheetTitle>
          <SheetDescription>
            Las principales (ej. Maquillaje, Accesorios) agrupan subcategorías (ej. Labios, Brochas).
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-4">
          <div>
            <Label htmlFor="category-name" className="mb-1.5 block">
              Nombre
            </Label>
            <Input
              id="category-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Labios"
            />
          </div>

          <div>
            <Label className="mb-1.5 block">Categoría principal</Label>
            <Select value={parentId} onValueChange={setParentId} disabled={hasChildren}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_PARENT}>Ninguna (es una categoría principal)</SelectItem>
                {parentOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id}>
                    {option.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasChildren && (
              <p className="mt-1 text-xs text-muted-foreground">
                Tiene subcategorías, así que se queda como principal.
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="category-description" className="mb-1.5 block">
              Descripción
            </Label>
            <Textarea
              id="category-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Opcional"
            />
          </div>

          <div>
            <Label className="mb-1.5 block">Foto</Label>
            <ImagePicker
              value={cover}
              onChange={setCover}
              disabled={saving}
              previewClassName="h-24 w-32"
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Sale en la página «Productos» y en la cabecera de la categoría.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium">Categoría activa</p>
              <p className="text-xs text-muted-foreground">
                Si la desactivas, sus productos no se muestran en la tienda
              </p>
            </div>
            <Switch checked={isActive} onCheckedChange={setIsActive} />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? "Guardando…" : category ? "Guardar cambios" : "Crear categoría"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
