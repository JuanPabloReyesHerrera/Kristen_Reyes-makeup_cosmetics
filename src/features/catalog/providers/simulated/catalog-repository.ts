import { popularityScore } from "../../core/popularity";
import type { Category, ProductFull } from "@/shared/domain/types";
import {
  isOnSale,
  type CatalogFilters,
  type CatalogRepository,
} from "../../core/catalog-repository";
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from "../../core/sample-products";

interface SimulatedOptions {
  products?: ProductFull[];
  categories?: Category[];
  /** Latencia simulada en ms, para ver estados de carga. */
  delayMs?: number;
}

const wait = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Minúsculas y sin tildes, para buscar "rimel" y encontrar "Rímel". */
const normalize = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const matches = (
  product: ProductFull,
  filters: CatalogFilters,
  categoryIds: Set<string> | null,
) => {
  if (!product.isActive) return false;
  if (filters.onSale && !isOnSale(product)) return false;
  if (categoryIds && !categoryIds.has(product.categoryId)) return false;
  if (filters.minPrice !== undefined && product.price < filters.minPrice) return false;
  if (filters.maxPrice !== undefined && product.price > filters.maxPrice) return false;
  if (filters.search) {
    const query = normalize(filters.search);
    const haystack = normalize(
      [product.name, product.marca, product.description, product.category?.name ?? ""].join(" "),
    );
    if (query && !haystack.includes(query)) return false;
  }
  return true;
};

/** Proveedor en memoria. El cursor es el desplazamiento (offset) como texto. */
export const createSimulatedCatalogRepository = ({
  products = MOCK_PRODUCTS,
  categories = MOCK_CATEGORIES,
  delayMs = 0,
}: SimulatedOptions = {}): CatalogRepository => ({
  async listCategories() {
    await wait(delayMs);
    return [...categories].sort((a, b) => a.name.localeCompare(b.name, "es"));
  },

  async listProducts(filters, { cursor, limit, order }) {
    await wait(delayMs);
    // La categoría elegida incluye sus subcategorías.
    const categoryIds = filters.categoryId
      ? new Set([
          filters.categoryId,
          ...categories.filter((c) => c.parentId === filters.categoryId).map((c) => c.id),
        ])
      : null;
    const now = Date.now();
    const score = (p: ProductFull) =>
      order === "popular" ? popularityScore(p.saleCount, p.createdAt, now) : 0;
    const filtered = products
      .filter((p) => matches(p, filters, categoryIds))
      .sort((a, b) => score(b) - score(a) || b.createdAt.localeCompare(a.createdAt)); // más nuevos primero (o más vendidos)

    const offset = Math.max(0, Number(cursor ?? 0) || 0);
    const end = offset + Math.max(1, limit);
    return {
      items: filtered.slice(offset, end),
      nextCursor: end < filtered.length ? String(end) : null,
    };
  },

  async getProductBySlug(slug) {
    await wait(delayMs);
    return products.find((p) => p.slug === slug && p.isActive) ?? null;
  },

  async listRelated(product, limit) {
    await wait(delayMs);
    const parentId = categories.find((c) => c.id === product.categoryId)?.parentId;
    const siblings = new Set(
      categories.filter((c) => parentId && c.parentId === parentId).map((c) => c.id),
    );
    const others = products.filter((p) => p.isActive && p.id !== product.id);
    return [
      ...others.filter((p) => p.categoryId === product.categoryId),
      ...others.filter((p) => p.categoryId !== product.categoryId && siblings.has(p.categoryId)),
    ].slice(0, limit);
  },

  async getCategoryBySlug(slug) {
    await wait(delayMs);
    return categories.find((c) => c.slug === slug && c.isActive) ?? null;
  },
});

export const simulatedCatalogRepository = createSimulatedCatalogRepository({
  delayMs: 250,
});
