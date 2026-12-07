import type { Category } from "@/shared/domain/types";
import { slugify } from "../../../products/core/products-repository";
import {
  validateCategoryInput,
  type CategoriesRepository,
  type CategoryInput,
} from "../../core/categories-repository";
import { MOCK_CATEGORIES } from "../../../products/providers/simulated/sample-products";

// Categorías en memoria (se pierden al recargar). El proveedor simulado de
// productos lee de aquí, así las dos pantallas ven las mismas categorías.

let categories: Category[] = MOCK_CATEGORIES.map((c) => ({ ...c }));

export function getSimulatedCategories(): Category[] {
  return categories.map((c) => ({ ...c }));
}

const fail = (message: string): never => {
  throw new Error(message);
};

const replace = (id: string, change: (c: Category) => Category) => {
  const current = categories.find((c) => c.id === id) ?? fail(`Categoría no encontrada: ${id}`);
  const next = change(current);
  categories = categories.map((c) => (c.id === id ? next : c));
  return { ...next };
};

const clean = (input: CategoryInput) => ({
  name: input.name.trim(),
  parentId: input.parentId || null,
  description: input.description?.trim() || null,
  cover: input.cover || null,
  isActive: input.isActive,
});

export const simulatedCategoriesRepository: CategoriesRepository = {
  async list() {
    return getSimulatedCategories().sort((a, b) => a.name.localeCompare(b.name, "es"));
  },
  async create(input) {
    const error = validateCategoryInput(null, input, categories);
    if (error) fail(error);
    const category: Category = {
      ...clean(input),
      id: `cat-${Date.now()}`,
      slug: slugify(input.name),
      createdAt: new Date().toISOString(),
    };
    categories = [...categories, category];
    return { ...category };
  },
  async update(id, input) {
    const error = validateCategoryInput(id, input, categories);
    if (error) fail(error);
    return replace(id, (c) => ({ ...c, ...clean(input) }));
  },
  async setActive(id, isActive) {
    return replace(id, (c) => ({ ...c, isActive }));
  },
  async uploadImage(file) {
    // Sin almacenamiento: vista previa local, solo vive en esta pestaña.
    return URL.createObjectURL(file);
  },
};
