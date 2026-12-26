import type { Category, ProductFull } from "@/shared/domain/types";

/** Filtros del catálogo. Todos opcionales; los vacíos no filtran. */
export interface CatalogFilters {
  categoryId?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  /** Solo productos en oferta (precio anterior mayor que el actual). */
  onSale?: boolean;
}

/** Paginación por cursor opaco: el cursor lo da la página anterior. */
export interface CatalogPagination {
  cursor?: string | null;
  limit: number;
  /**
   * Orden. `newest` (por defecto): más nuevos primero. `popular` («Más vendidos»): mezcla de
   * lo más vendido con lo más reciente, de mayor a menor `popularityScore` (ver
   * `core/popularity.ts`); a igual puntaje, el más nuevo primero.
   */
  order?: CatalogOrder;
}

export type CatalogOrder = "newest" | "popular";

export interface CatalogProductsPage {
  items: ProductFull[];
  nextCursor: string | null;
}

/**
 * Contrato de datos del catálogo. Solo devuelve productos con `isActive = true`.
 * Proveedores: `providers/simulated/` (datos de ejemplo). Más adelante `providers/supabase/`.
 */
export interface CatalogRepository {
  listCategories(): Promise<Category[]>;
  listProducts(
    filters: CatalogFilters,
    pagination: CatalogPagination,
  ): Promise<CatalogProductsPage>;
  /** Producto activo y visible por su slug; null si no existe o está oculto. */
  getProductBySlug(slug: string): Promise<ProductFull | null>;
  /** Otros productos de la misma categoría (y de sus hermanas si faltan). */
  listRelated(product: ProductFull, limit: number): Promise<ProductFull[]>;
  /** Categoría visible por su slug; null si no existe o está oculta. */
  getCategoryBySlug(slug: string): Promise<Category | null>;
}

/** En oferta: tiene precio anterior mayor que el actual. */
export const isOnSale = (product: { price: number; compareAtPrice: number | null }) =>
  product.compareAtPrice !== null && product.compareAtPrice > product.price;
