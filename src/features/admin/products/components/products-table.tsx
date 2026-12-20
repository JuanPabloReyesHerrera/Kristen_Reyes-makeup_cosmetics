"use client";

import { Eye, EyeOff, PackageSearch, Pencil } from "lucide-react";
import { Button } from "@/shared/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table";
import type { Category, AdminProduct } from "@/shared/domain/types";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { MarginLabel } from "@/features/profit";
import { ProductStatusBadge } from "./product-status-badge";
import { categoryLabel } from "../../categories/core/category-tree";

interface ProductsTableProps {
  products: AdminProduct[];
  categories: Category[];
  onEdit: (product: AdminProduct) => void;
  onToggleActive: (product: AdminProduct) => void;
  minMarginPercent: number;
}

export function ProductsTable({
  products,
  categories,
  onEdit,
  onToggleActive,
  minMarginPercent,
}: ProductsTableProps) {
  const formatPrice = useFormatPrice();
  const categoryName = (categoryId: string) => {
    const category = categories.find((c) => c.id === categoryId);
    return category ? categoryLabel(category, categories) : "—";
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Producto</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Precio</TableHead>
              <TableHead>Margen</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Vendidos</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center">
                  <PackageSearch className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    No se encontraron productos
                  </p>
                </TableCell>
              </TableRow>
            )}

            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary">
                      <span className="font-heading text-sm text-secondary-foreground">
                        {product.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium leading-tight">
                        {product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{product.marca}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm">
                  {categoryName(product.categoryId)}
                </TableCell>
                <TableCell className="text-sm">{formatPrice(product.price)}</TableCell>
                <TableCell className="text-sm">
                  <MarginLabel price={product.price} cost={product.costPrice} minMarginPercent={minMarginPercent} />
                </TableCell>
                <TableCell className="text-sm">
                  {product.count}
                  {product.count === 0 && product.isActive && (
                    <span className="block text-[11px] text-destructive">Agotado</span>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {product.saleCount}
                </TableCell>
                <TableCell>
                  <ProductStatusBadge isActive={product.isActive} />
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(product)}
                      aria-label="Editar producto"
                      title="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onToggleActive(product)}
                      aria-label={
                        product.isActive ? "Desactivar producto" : "Activar producto"
                      }
                      title={product.isActive ? "Desactivar" : "Activar"}
                    >
                      {product.isActive ? (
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
