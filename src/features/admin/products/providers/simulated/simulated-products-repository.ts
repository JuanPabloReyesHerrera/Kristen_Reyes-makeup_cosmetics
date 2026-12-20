import type { Category, AdminProduct } from "@/shared/domain/types";
import {
  categoryWithChildren,
  matchesFilters,
  slugify,
  validateProductInput,
  type ProductInput,
  type ProductsRepository,
} from "../../core/products-repository";
import { getSimulatedCategories } from "../../../categories/providers/simulated/simulated-categories-repository";
import { MOCK_COSTS, MOCK_PRODUCTS } from "./sample-products";

// Proveedor en memoria con los datos de ejemplo. Los cambios viven
// mientras la pestaña esté abierta (se pierden al recargar).

export function createSimulatedProductsRepository(): ProductsRepository {
  // Las categorías salen del simulado de categorías (cambian en /admin/categories).
  const findCategory = (id: string): Category | null =>
    getSimulatedCategories().find((c) => c.id === id) ?? null;
  const ensureValid = (input: ProductInput) => {
    const error = validateProductInput(input, getSimulatedCategories());
    if (error) throw new Error(error);
  };

  let products: AdminProduct[] = MOCK_PRODUCTS.map((p) => ({
    ...p,
    images: [...p.images],
    category: findCategory(p.categoryId),
    characteristics: [],
    costPrice: MOCK_COSTS[p.id] ?? null,
  }));

  const clone = (p: AdminProduct): AdminProduct => ({
    ...p,
    images: [...p.images],
    characteristics: p.characteristics.map((c) => ({ ...c })),
  });

  const replace = (id: string, change: (p: AdminProduct) => AdminProduct) => {
    const current = products.find((p) => p.id === id);
    if (!current) throw new Error(`Producto no encontrado: ${id}`);
    const next = change(current);
    products = products.map((p) => (p.id === id ? next : p));
    return clone(next);
  };

  const fromInput = (input: ProductInput) => ({
    name: input.name,
    marca: input.marca,
    categoryId: input.categoryId,
    category: findCategory(input.categoryId),
    price: input.price,
    compareAtPrice: input.compareAtPrice,
    costPrice: input.costPrice,
    count: input.count,
    description: input.description,
    details: input.details,
    isActive: input.isActive,
    images: [...input.images],
    characteristics: input.characteristics.map((c) => ({ ...c })),
  });

  return {
    async list(filters) {
      const categoryId = filters?.categoryId;
      const ids =
        categoryId && categoryId !== "all"
          ? categoryWithChildren(categoryId, getSimulatedCategories())
          : null;
      return products
        .filter((p) => matchesFilters(p, filters, ids))
        .map((p) => ({ ...clone(p), category: findCategory(p.categoryId) }));
    },
    async listCategories() {
      return getSimulatedCategories();
    },
    async create(input) {
      ensureValid(input);
      const now = new Date().toISOString();
      const product: AdminProduct = {
        ...fromInput(input),
        id: `p-${Date.now()}`,
        slug: slugify(input.name),
        cover: input.images[0] ?? "",
        saleCount: 0,
        createdAt: now,
        updatedAt: now,
      };
      products = [...products, product];
      return clone(product);
    },
    async update(id, input) {
      ensureValid(input);
      return replace(id, (p) => ({
        ...p,
        ...fromInput(input),
        cover: input.images[0] ?? p.cover,
        updatedAt: new Date().toISOString(),
      }));
    },
    async setActive(id, isActive) {
      return replace(id, (p) => ({ ...p, isActive, updatedAt: new Date().toISOString() }));
    },
    async listBrands() {
      const brands = new Set(products.map((p) => p.marca.trim()).filter(Boolean));
      return [...brands].sort((a, b) => a.localeCompare(b, "es"));
    },
    async uploadImage(file) {
      // Sin almacenamiento: vista previa local, solo vive en esta pestaña.
      return URL.createObjectURL(file);
    },
  };
}
