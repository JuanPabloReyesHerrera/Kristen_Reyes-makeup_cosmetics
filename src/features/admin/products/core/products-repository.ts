import type { Category, ProductCharacteristic, AdminProduct } from "@/shared/domain/types";

// Contrato de datos del admin de productos. Los componentes solo conocen
// esta interfaz; el proveedor (simulated hoy, supabase después) se elige
// en providers/index.ts. Sin `delete`: los productos solo se desactivan.

export interface ProductsListFilters {
  search?: string;
  categoryId?: string | "all";
  status?: "all" | "active" | "inactive";
}

export interface ProductInput {
  name: string;
  marca: string;
  categoryId: string;
  price: number;
  /** Precio anterior; null = sin oferta. Si se da, debe ser mayor que price. */
  compareAtPrice: number | null;
  /** Costo de adquisición; null = sin dato. Solo el panel lo ve. */
  costPrice: number | null;
  count: number;
  description: string;
  /** Descripción detallada (página del producto); "" = sin texto. */
  details: string;
  isActive: boolean;
  images: string[];
  characteristics: ProductCharacteristic[];
}

export interface ProductsRepository {
  list(filters?: ProductsListFilters): Promise<AdminProduct[]>;
  listCategories(): Promise<Category[]>;
  create(input: ProductInput): Promise<AdminProduct>;
  update(id: string, input: ProductInput): Promise<AdminProduct>;
  setActive(id: string, isActive: boolean): Promise<AdminProduct>;
  /** Marcas ya usadas (sin repetir, sin vacías), para autocompletar. */
  listBrands(): Promise<string[]>;
  /** Sube una imagen y devuelve su URL pública. */
  uploadImage(file: File): Promise<string>;
}

/** Validación común a los proveedores. Devuelve el mensaje de error o null. */
export function validateProductInput(input: ProductInput, categories: Category[]): string | null {
  if (!input.name.trim()) return "El nombre es obligatorio";
  if (!Number.isFinite(input.price) || input.price <= 0) return "Ingresa un precio válido";
  if (
    input.compareAtPrice !== null &&
    (!Number.isFinite(input.compareAtPrice) || input.compareAtPrice <= input.price)
  )
    return "El precio anterior debe ser mayor que el precio actual (o déjalo vacío)";
  if (input.costPrice !== null && (!Number.isFinite(input.costPrice) || input.costPrice < 0))
    return "Ingresa un costo válido (o déjalo vacío)";
  if (!Number.isInteger(input.count) || input.count < 0) return "El stock debe ser un número entero";
  if (!categories.some((c) => c.id === input.categoryId)) return "Elige una categoría";
  return null;
}

/** La categoría y sus subcategorías: filtrar por «Maquillaje» incluye «Labios». */
export function categoryWithChildren(categoryId: string, categories: Category[]): Set<string> {
  return new Set([
    categoryId,
    ...categories.filter((c) => c.parentId === categoryId).map((c) => c.id),
  ]);
}

export function matchesFilters(
  product: AdminProduct,
  filters: ProductsListFilters = {},
  categoryIds: Set<string> | null = null,
) {
  const { search = "", status = "all" } = filters;
  if (status === "active" && !product.isActive) return false;
  if (status === "inactive" && product.isActive) return false;
  if (categoryIds && !categoryIds.has(product.categoryId)) return false;
  if (
    search &&
    !`${product.name} ${product.marca}`.toLowerCase().includes(search.toLowerCase())
  )
    return false;
  return true;
}

export function slugify(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-");
}
