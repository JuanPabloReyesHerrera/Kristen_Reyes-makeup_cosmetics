"use server";

import { and, asc, desc, eq, ilike, inArray, ne, or, type SQL } from "drizzle-orm";
import { adminDb } from "@/shared/db/client";
import { categories, productCharacteristics, products } from "@/shared/db/schema";
import { toCategory, toAdminProduct } from "@/shared/db/mappers";
import type { Category, AdminProduct } from "@/shared/domain/types";
import { requireAdmin } from "@/shared/supabase/require-admin";
import { uniqueSlug } from "../../../core/unique-slug";
import { revalidateStore } from "../../../core/revalidate-store";
import {
  categoryWithChildren,
  validateProductInput,
  type ProductInput,
  type ProductsListFilters,
} from "../../core/products-repository";

// Server Actions del proveedor supabase de productos. Todas exigen admin.
// Escriben con adminDb (conexión directa, sin RLS), nunca desde el cliente.

const withRelations = { category: true, characteristics: true } as const;

const listAllCategories = async (): Promise<Category[]> =>
  (await adminDb.select().from(categories).orderBy(asc(categories.name))).map(toCategory);

const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

const findFull = async (id: string): Promise<AdminProduct> => {
  const row = await adminDb.query.products.findFirst({
    where: eq(products.id, id),
    with: withRelations,
  });
  if (!row) throw new Error("Producto no encontrado");
  return toAdminProduct(row);
};

const cleanCharacteristics = (input: ProductInput, productId: string) =>
  input.characteristics
    .map((c) => ({ label: c.label.trim(), value: c.value.trim() }))
    .filter((c) => c.label || c.value)
    .map((c) => ({ ...c, productId }));

const productValues = (input: ProductInput) => ({
  name: input.name.trim(),
  marca: input.marca.trim(),
  categoryId: input.categoryId,
  price: input.price.toFixed(2), // numeric(10,2) se escribe como texto
  compareAtPrice: input.compareAtPrice === null ? null : input.compareAtPrice.toFixed(2),
  costPrice: input.costPrice === null ? null : input.costPrice.toFixed(2),
  count: input.count,
  description: input.description.trim(),
  details: input.details.trim(),
  isActive: input.isActive,
  images: input.images.filter(Boolean),
  cover: input.images.find(Boolean) ?? "",
});

const ensureValid = async (input: ProductInput) => {
  const error = validateProductInput(input, await listAllCategories());
  if (error) throw new Error(error);
};

export async function listProductsAction(filters: ProductsListFilters = {}): Promise<AdminProduct[]> {
  await requireAdmin();
  const conditions: SQL[] = [];

  if (filters.status === "active") conditions.push(eq(products.isActive, true));
  if (filters.status === "inactive") conditions.push(eq(products.isActive, false));

  if (filters.categoryId && filters.categoryId !== "all") {
    const ids = categoryWithChildren(filters.categoryId, await listAllCategories());
    conditions.push(inArray(products.categoryId, [...ids]));
  }

  const search = filters.search?.trim();
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    conditions.push(or(ilike(products.name, pattern), ilike(products.marca, pattern))!);
  }

  const rows = await adminDb.query.products.findMany({
    where: conditions.length ? and(...conditions) : undefined,
    with: withRelations,
    orderBy: desc(products.createdAt),
  });
  return rows.map(toAdminProduct);
}

export async function listProductCategoriesAction(): Promise<Category[]> {
  await requireAdmin();
  return listAllCategories();
}

export async function createProductAction(input: ProductInput): Promise<AdminProduct> {
  await requireAdmin();
  await ensureValid(input);
  const taken = await adminDb.select({ slug: products.slug }).from(products);
  const slug = uniqueSlug(input.name, new Set(taken.map((r) => r.slug)));

  const id = await adminDb.transaction(async (tx) => {
    const [row] = await tx
      .insert(products)
      .values({ ...productValues(input), slug })
      .returning({ id: products.id });
    const characteristics = cleanCharacteristics(input, row.id);
    if (characteristics.length) await tx.insert(productCharacteristics).values(characteristics);
    return row.id;
  });
  revalidateStore();
  return findFull(id);
}

export async function updateProductAction(id: string, input: ProductInput): Promise<AdminProduct> {
  await requireAdmin();
  await ensureValid(input);
  // El slug no cambia al renombrar, para no romper enlaces.
  await adminDb.transaction(async (tx) => {
    const updated = await tx
      .update(products)
      .set(productValues(input))
      .where(eq(products.id, id))
      .returning({ id: products.id });
    if (!updated.length) throw new Error("Producto no encontrado");
    // Las características se reemplazan por las del formulario.
    await tx.delete(productCharacteristics).where(eq(productCharacteristics.productId, id));
    const characteristics = cleanCharacteristics(input, id);
    if (characteristics.length) await tx.insert(productCharacteristics).values(characteristics);
  });
  revalidateStore();
  return findFull(id);
}

export async function setProductActiveAction(id: string, isActive: boolean): Promise<AdminProduct> {
  await requireAdmin();
  const updated = await adminDb
    .update(products)
    .set({ isActive })
    .where(eq(products.id, id))
    .returning({ id: products.id });
  if (!updated.length) throw new Error("Producto no encontrado");
  revalidateStore();
  return findFull(id);
}

export async function listBrandsAction(): Promise<string[]> {
  await requireAdmin();
  const rows = await adminDb
    .selectDistinct({ marca: products.marca })
    .from(products)
    .where(ne(products.marca, ""))
    .orderBy(asc(products.marca));
  return rows.map((r) => r.marca);
}
