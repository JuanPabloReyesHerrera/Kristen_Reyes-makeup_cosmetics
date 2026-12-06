import type { Category, ProductFull } from "@/shared/domain/types";

/** Con este stock o menos, un producto activo cuenta como «poco stock». */
export const LOW_STOCK_THRESHOLD = 3;
const LIST_SIZE = 5;

export interface DashboardSummary {
  totals: {
    active: number;
    inactive: number;
    outOfStock: number;
    lowStock: number;
    categories: number;
    /** Unidades × precio de los productos activos. */
    stockValue: number;
  };
  /** Activos sin stock primero, luego los de poco stock (menos stock primero). */
  needsRestock: ProductFull[];
  bestSellers: ProductFull[];
  latest: ProductFull[];
  /** Categorías activas sin ningún producto activo. */
  emptyCategories: Category[];
}

/** Resumen del panel a partir de todos los productos y categorías. Función pura. */
export function buildSummary(products: ProductFull[], categories: Category[]): DashboardSummary {
  const active = products.filter((p) => p.isActive);
  const restock = active
    .filter((p) => p.count <= LOW_STOCK_THRESHOLD)
    .sort((a, b) => a.count - b.count || a.name.localeCompare(b.name, "es"));
  const usedCategoryIds = new Set(active.map((p) => p.categoryId));
  const activeCategories = categories.filter((c) => c.isActive);

  return {
    totals: {
      active: active.length,
      inactive: products.length - active.length,
      outOfStock: active.filter((p) => p.count === 0).length,
      lowStock: active.filter((p) => p.count > 0 && p.count <= LOW_STOCK_THRESHOLD).length,
      categories: activeCategories.length,
      stockValue: active.reduce((sum, p) => sum + p.count * p.price, 0),
    },
    needsRestock: restock.slice(0, LIST_SIZE * 2),
    bestSellers: active
      .filter((p) => p.saleCount > 0)
      .sort((a, b) => b.saleCount - a.saleCount)
      .slice(0, LIST_SIZE),
    latest: [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, LIST_SIZE),
    // Una principal con subcategorías con productos no cuenta como vacía.
    emptyCategories: activeCategories.filter(
      (c) =>
        !usedCategoryIds.has(c.id) &&
        !categories.some((child) => child.parentId === c.id && usedCategoryIds.has(child.id)),
    ),
  };
}
