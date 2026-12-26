"use server";

import { and, asc, desc, eq, gt, gte, ilike, inArray, isNotNull, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/shared/db/client";
import { categories, products } from "@/shared/db/schema";
import { toCategory, toProductFull } from "@/shared/db/mappers";
import type { Category, ProductFull } from "@/shared/domain/types";
import type {
  CatalogFilters,
  CatalogPagination,
  CatalogProductsPage,
} from "../../core/catalog-repository";
import { POPULARITY_GRACE_DAYS } from "../../core/popularity";

// Lecturas públicas del catálogo (sin login). Solo productos activos de
// categorías activas (y con su categoría principal activa).

const MAX_LIMIT = 48;

const escapeLike = (text: string) => text.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Categorías visibles: activas y, si son subcategoría, con la principal activa. */
const visibleCategories = async (): Promise<Category[]> => {
  const all = (await db.select().from(categories).orderBy(asc(categories.name))).map(toCategory);
  const activeIds = new Set(all.filter((c) => c.isActive).map((c) => c.id));
  return all.filter((c) => c.isActive && (!c.parentId || activeIds.has(c.parentId)));
};

export async function listCatalogCategoriesAction(): Promise<Category[]> {
  return visibleCategories();
}

/** Tope del texto de búsqueda (un nombre de producto cabe de sobra). */
const MAX_SEARCH = 100;
const finiteOrUndefined = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

/**
 * Esta acción es pública: cualquiera puede llamarla con lo que quiera, no solo el catálogo.
 * Se normalizan las entradas para que un valor raro dé una lista vacía y no un error.
 */
function cleanFilters(filters: CatalogFilters): CatalogFilters {
  return {
    categoryId: typeof filters?.categoryId === "string" ? filters.categoryId : undefined,
    search: typeof filters?.search === "string" ? filters.search.slice(0, MAX_SEARCH) : undefined,
    minPrice: finiteOrUndefined(filters?.minPrice),
    maxPrice: finiteOrUndefined(filters?.maxPrice),
    onSale: filters?.onSale === true,
  };
}

export async function listCatalogProductsAction(
  rawFilters: CatalogFilters,
  { cursor, limit, order }: CatalogPagination,
): Promise<CatalogProductsPage> {
  const filters = cleanFilters(rawFilters);
  const visible = await visibleCategories();
  let categoryIds = visible.map((c) => c.id);
  if (filters.categoryId) {
    // La categoría elegida y sus subcategorías.
    categoryIds = categoryIds.filter(
      (id) =>
        id === filters.categoryId ||
        visible.find((c) => c.id === id)?.parentId === filters.categoryId,
    );
  }
  if (!categoryIds.length) return { items: [], nextCursor: null };

  const conditions: SQL[] = [
    eq(products.isActive, true),
    inArray(products.categoryId, categoryIds),
  ];
  if (filters.minPrice !== undefined) conditions.push(gte(products.price, String(filters.minPrice)));
  if (filters.maxPrice !== undefined) conditions.push(lte(products.price, String(filters.maxPrice)));
  if (filters.onSale)
    conditions.push(isNotNull(products.compareAtPrice), gt(products.compareAtPrice, products.price));
  // «Más vendidos»: la misma cuenta que `popularityScore` (core/popularity.ts).
  const popularity = sql`(greatest(${products.saleCount}, 0) + 1)::float8 / (greatest(extract(epoch from (now() - ${products.createdAt})), 0) / 86400.0 + ${POPULARITY_GRACE_DAYS})`;
  const search = filters.search?.trim();
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    conditions.push(
      or(
        ilike(products.name, pattern),
        ilike(products.marca, pattern),
        ilike(products.description, pattern),
      )!,
    );
  }

  // Cursor = desplazamiento (offset) como texto, igual que el simulado.
  const offset = Math.max(0, Math.trunc(Number(cursor ?? 0)) || 0);
  const pageSize = Math.min(MAX_LIMIT, Math.max(1, Math.trunc(Number(limit)) || 1));
  const rows = await db.query.products.findMany({
    where: and(...conditions),
    with: { category: true, characteristics: true },
    orderBy: [
      ...(order === "popular" ? [desc(popularity)] : []),
      desc(products.createdAt), // más nuevos primero
      desc(products.id),
    ],
    limit: pageSize + 1, // uno de más para saber si hay otra página
    offset,
  });

  return {
    items: rows.slice(0, pageSize).map(toProductFull),
    nextCursor: rows.length > pageSize ? String(offset + pageSize) : null,
  };
}

export async function getCatalogProductBySlugAction(slug: string): Promise<ProductFull | null> {
  const visibleIds = (await visibleCategories()).map((c) => c.id);
  if (!visibleIds.length) return null;
  const row = await db.query.products.findFirst({
    where: and(
      eq(products.slug, slug),
      eq(products.isActive, true),
      inArray(products.categoryId, visibleIds),
    ),
    with: { category: true, characteristics: true },
  });
  return row ? toProductFull(row) : null;
}

export async function listCatalogRelatedAction(
  productId: string,
  categoryId: string,
  limit: number,
): Promise<ProductFull[]> {
  const visible = await visibleCategories();
  const parentId = visible.find((c) => c.id === categoryId)?.parentId;
  const siblingIds = visible.filter((c) => parentId && c.parentId === parentId).map((c) => c.id);
  const ids = [...new Set([categoryId, ...siblingIds])].filter((id) => visible.some((c) => c.id === id));
  if (!ids.length) return [];
  const rows = await db.query.products.findMany({
    where: and(eq(products.isActive, true), ne(products.id, productId), inArray(products.categoryId, ids)),
    with: { category: true, characteristics: true },
    orderBy: desc(products.createdAt),
    limit: Math.min(MAX_LIMIT, limit * 3),
  });
  // Primero los de la misma categoría, luego los de categorías hermanas.
  const all = rows.map(toProductFull);
  return [
    ...all.filter((p) => p.categoryId === categoryId),
    ...all.filter((p) => p.categoryId !== categoryId),
  ].slice(0, limit);
}

export async function getCatalogCategoryBySlugAction(slug: string): Promise<Category | null> {
  return (await visibleCategories()).find((c) => c.slug === slug) ?? null;
}
