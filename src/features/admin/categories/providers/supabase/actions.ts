"use server";

import { asc, eq } from "drizzle-orm";
import { adminDb } from "@/shared/db/client";
import { categories } from "@/shared/db/schema";
import { toCategory } from "@/shared/db/mappers";
import type { Category } from "@/shared/domain/types";
import { requireAdmin } from "@/shared/supabase/require-admin";
import { uniqueSlug } from "../../../core/unique-slug";
import { revalidateStore } from "../../../core/revalidate-store";
import { validateCategoryInput, type CategoryInput } from "../../core/categories-repository";

// Server Actions del proveedor supabase de categorías. Todas exigen admin.

const listAll = async () =>
  (await adminDb.select().from(categories).orderBy(asc(categories.name))).map(toCategory);

const clean = (input: CategoryInput) => ({
  name: input.name.trim(),
  parentId: input.parentId || null,
  description: input.description?.trim() || null,
  cover: input.cover || null,
  isActive: input.isActive,
});

const ensureValid = (id: string | null, input: CategoryInput, all: Category[]) => {
  const error = validateCategoryInput(id, input, all);
  if (error) throw new Error(error);
};

export async function listCategoriesAction(): Promise<Category[]> {
  await requireAdmin();
  return listAll();
}

export async function createCategoryAction(input: CategoryInput): Promise<Category> {
  await requireAdmin();
  const all = await listAll();
  ensureValid(null, input, all);
  const slug = uniqueSlug(input.name, new Set(all.map((c) => c.slug)));
  const [row] = await adminDb
    .insert(categories)
    .values({ ...clean(input), slug })
    .returning();
  revalidateStore();
  return toCategory(row);
}

export async function updateCategoryAction(id: string, input: CategoryInput): Promise<Category> {
  await requireAdmin();
  ensureValid(id, input, await listAll());
  // El slug no cambia al renombrar, para no romper enlaces.
  const [row] = await adminDb
    .update(categories)
    .set(clean(input))
    .where(eq(categories.id, id))
    .returning();
  if (!row) throw new Error("Categoría no encontrada");
  revalidateStore();
  return toCategory(row);
}

export async function setCategoryActiveAction(id: string, isActive: boolean): Promise<Category> {
  await requireAdmin();
  const [row] = await adminDb
    .update(categories)
    .set({ isActive })
    .where(eq(categories.id, id))
    .returning();
  if (!row) throw new Error("Categoría no encontrada");
  revalidateStore();
  return toCategory(row);
}
