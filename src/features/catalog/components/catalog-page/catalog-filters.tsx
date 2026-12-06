"use client";

import { Search } from "lucide-react";
import type { Category } from "@/shared/domain/types";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

/** Principales por nombre, cada una seguida de sus subcategorías. */
const categoryTree = (categories: Category[]) => {
  const ids = new Set(categories.map((c) => c.id));
  const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, "es");
  return categories
    .filter((c) => !c.parentId || !ids.has(c.parentId))
    .sort(byName)
    .flatMap((root) => [
      { category: root, isChild: false },
      ...categories
        .filter((c) => c.parentId === root.id)
        .sort(byName)
        .map((category) => ({ category, isChild: true })),
    ]);
};

/** Valor del select para "todas las categorías" (Radix no acepta ""). */
export const ALL_CATEGORIES = "all";

export interface CatalogFiltersValue {
  categoryId: string;
  search: string;
  minPrice: string;
  maxPrice: string;
}

interface CatalogFiltersProps {
  categories: Category[];
  value: CatalogFiltersValue;
  onChange: (value: CatalogFiltersValue) => void;
  /** false en páginas de una categoría (ya está fijada). */
  showCategory?: boolean;
}

export const CatalogFiltersBar = ({
  categories,
  value,
  onChange,
  showCategory = true,
}: CatalogFiltersProps) => {
  const set = (patch: Partial<CatalogFiltersValue>) =>
    onChange({ ...value, ...patch });

  return (
    <div
      className={
        showCategory
          ? "grid gap-4 md:grid-cols-[1fr_minmax(12rem,16rem)_auto] md:items-end"
          : "grid gap-4 md:grid-cols-[1fr_auto] md:items-end"
      }
    >
      <div className="space-y-2">
        <Label htmlFor="catalog-search">Buscar</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="catalog-search"
            type="search"
            placeholder="Nombre, marca o descripción"
            className="pl-9"
            value={value.search}
            onChange={(e) => set({ search: e.target.value })}
          />
        </div>
      </div>

      {showCategory && (
      <div className="space-y-2">
        <Label htmlFor="catalog-category">Categoría</Label>
        <Select
          value={value.categoryId}
          onValueChange={(categoryId) => set({ categoryId })}
        >
          <SelectTrigger id="catalog-category" className="w-full">
            <SelectValue placeholder="Todas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>Todas</SelectItem>
            {categoryTree(categories).map(({ category, isChild }) => (
              <SelectItem key={category.id} value={category.id}>
                {isChild ? `↳ ${category.name}` : category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      )}

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium leading-none mb-2">Precio</legend>
        <div className="flex items-center gap-2">
          <Input
            aria-label="Precio mínimo"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Mín."
            className="w-28"
            value={value.minPrice}
            onChange={(e) => set({ minPrice: e.target.value })}
          />
          <span className="text-muted-foreground">–</span>
          <Input
            aria-label="Precio máximo"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Máx."
            className="w-28"
            value={value.maxPrice}
            onChange={(e) => set({ maxPrice: e.target.value })}
          />
        </div>
      </fieldset>
    </div>
  );
};
