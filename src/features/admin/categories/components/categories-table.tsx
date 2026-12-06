"use client";

import { Eye, EyeOff, FolderOpen, Pencil } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";
import type { Category } from "@/shared/domain/types";
import { sortAsTree } from "../core/category-tree";

interface CategoriesTableProps {
  categories: Category[];
  onEdit: (category: Category) => void;
  onToggleActive: (category: Category) => void;
}

export function CategoriesTable({ categories, onEdit, onToggleActive }: CategoriesTableProps) {
  const rows = sortAsTree(categories);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Categoría</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="py-12 text-center">
                  <FolderOpen className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">Aún no hay categorías</p>
                </TableCell>
              </TableRow>
            )}

            {rows.map(({ category, depth }) => (
              <TableRow key={category.id}>
                <TableCell className={depth === 1 ? "pl-10 text-sm" : "text-sm font-medium"}>
                  {depth === 1 && <span className="mr-1.5 text-muted-foreground">↳</span>}
                  {category.name}
                </TableCell>
                <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                  {category.description ?? "—"}
                </TableCell>
                <TableCell>
                  <Badge variant={category.isActive ? "default" : "secondary"}>
                    {category.isActive ? "Activa" : "Inactiva"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(category)}
                      aria-label="Editar categoría"
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onToggleActive(category)}
                      aria-label={category.isActive ? "Desactivar categoría" : "Activar categoría"}
                      title={category.isActive ? "Desactivar" : "Activar"}
                    >
                      {category.isActive ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
