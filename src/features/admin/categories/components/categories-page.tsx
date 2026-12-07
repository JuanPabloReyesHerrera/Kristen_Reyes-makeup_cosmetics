"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import type { Category } from "@/shared/domain/types";
import type { CategoryInput } from "../core/categories-repository";
import { categoriesRepository } from "../providers";
import { CategoriesTable } from "./categories-table";
import { CategoryFormSheet } from "./category-form-sheet";

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo guardar. Intenta de nuevo.";

export function CategoriesPage() {
  const repository = categoriesRepository;
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    repository
      .list()
      .then((result) => {
        if (cancelled) return;
        setCategories(result);
        setLoadError(null);
      })
      .catch(() => !cancelled && setLoadError("No pudimos cargar las categorías."));
    return () => {
      cancelled = true;
    };
  }, [repository, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  const openForm = (category: Category | null) => {
    setEditing(category);
    setFormKey((key) => key + 1);
    setSheetOpen(true);
  };

  const handleSubmit = async (input: CategoryInput, coverFile?: File) => {
    try {
      if (coverFile) input = { ...input, cover: await repository.uploadImage(coverFile) };
      if (editing) await repository.update(editing.id, input);
      else await repository.create(input);
      setSheetOpen(false);
      reload();
      return null;
    } catch (error) {
      return errorText(error);
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      await repository.setActive(category.id, !category.isActive);
      reload();
    } catch (error) {
      setLoadError(errorText(error));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Categorías</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {categories.length} categorías · dos niveles: principal y subcategoría
          </p>
        </div>
        <Button onClick={() => openForm(null)}>
          <Plus className="mr-1.5 h-4 w-4" />
          Nueva categoría
        </Button>
      </div>

      {loadError && <p className="text-sm text-destructive">{loadError}</p>}

      <CategoriesTable
        categories={categories}
        onEdit={(category) => openForm(category)}
        onToggleActive={handleToggleActive}
      />

      <CategoryFormSheet
        key={formKey}
        open={sheetOpen}
        category={editing}
        categories={categories}
        onOpenChange={setSheetOpen}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
