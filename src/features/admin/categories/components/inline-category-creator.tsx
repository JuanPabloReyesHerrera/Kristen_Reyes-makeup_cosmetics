"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import type { Category } from "@/shared/domain/types";
import type { CategoryInput } from "../core/categories-repository";

const NO_PARENT = "none";

interface InlineCategoryCreatorProps {
  categories: Category[];
  /** Crea la categoría y devuelve la nueva (o lanza un error con el mensaje). */
  onCreate: (input: CategoryInput) => Promise<Category>;
  onCreated: (category: Category) => void;
  onCancel: () => void;
}

/** Formulario corto para crear una categoría sin salir del formulario de producto. */
export function InlineCategoryCreator({
  categories,
  onCreate,
  onCreated,
  onCancel,
}: InlineCategoryCreatorProps) {
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState(NO_PARENT);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const parents = categories
    .filter((c) => !c.parentId && c.isActive)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const create = async () => {
    if (!name.trim()) {
      setError("Escribe el nombre de la categoría");
      return;
    }
    setSaving(true);
    try {
      const category = await onCreate({
        name,
        parentId: parentId === NO_PARENT ? null : parentId,
        description: null,
        cover: null,
        isActive: true,
      });
      onCreated(category);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear la categoría");
      setSaving(false);
    }
  };

  return (
    <div className="mt-2 space-y-2 rounded-lg border border-dashed border-border p-3">
      <p className="text-xs font-medium">Nueva categoría</p>
      <Input
        aria-label="Nombre de la nueva categoría"
        placeholder="Ej: Brochas"
        value={name}
        autoFocus
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            create();
          }
        }}
      />
      <Select value={parentId} onValueChange={setParentId}>
        <SelectTrigger aria-label="Categoría principal" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_PARENT}>Es una categoría principal</SelectItem>
          {parents.map((parent) => (
            <SelectItem key={parent.id} value={parent.id}>
              Dentro de {parent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <p className="text-xs text-destructive">{error}</p>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={saving}>
          Cancelar
        </Button>
        <Button type="button" size="sm" onClick={create} disabled={saving}>
          {saving ? "Creando…" : "Crear y usar"}
        </Button>
      </div>
    </div>
  );
}
