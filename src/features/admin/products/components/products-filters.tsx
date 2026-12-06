"use client";

import { Search } from "lucide-react";
import { Input } from "@/shared/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import type { Category } from "@/shared/domain/types";
import type { ProductsFiltersState } from "../types";
import { sortAsTree } from "../../categories/core/category-tree";

interface ProductsFiltersProps {
  categories: Category[];
  value: ProductsFiltersState;
  onChange: (value: ProductsFiltersState) => void;
}

export function ProductsFilters({ categories, value, onChange }: ProductsFiltersProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <div className="relative flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={value.search}
          onChange={(e) => onChange({ ...value, search: e.target.value })}
          placeholder="Buscar por nombre o marca..."
          className="pl-9"
        />
      </div>

      <Select
        value={value.categoryId}
        onValueChange={(categoryId) => onChange({ ...value, categoryId })}
      >
        <SelectTrigger className="sm:w-44">
          <SelectValue placeholder="Categoría" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas las categorías</SelectItem>
          {sortAsTree(categories).map(({ category, depth }) => (
            <SelectItem key={category.id} value={category.id}>
              {depth === 1 ? `↳ ${category.name}` : category.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={value.status}
        onValueChange={(status) =>
          onChange({ ...value, status: status as ProductsFiltersState["status"] })
        }
      >
        <SelectTrigger className="sm:w-40">
          <SelectValue placeholder="Estado" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="active">Activos</SelectItem>
          <SelectItem value="inactive">Inactivos</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
