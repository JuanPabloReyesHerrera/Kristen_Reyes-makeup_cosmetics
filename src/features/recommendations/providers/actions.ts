"use server";

import { and, countDistinct, desc, eq, gt, inArray, notInArray, or } from "drizzle-orm";
import { db } from "@/shared/db/client";
import { orderItems, orders, products } from "@/shared/db/schema";
import { toProduct } from "@/shared/db/mappers";
import { dataProvider } from "@/shared/config/data-provider";
import type { Category, Product } from "@/shared/domain/types";
import { catalogRepository, productHref } from "@/features/catalog";
import { COUNTED_STATUSES, listOrders } from "@/features/orders";
import { rankProducts, type BoughtTogether } from "../core/rank-products";

// Lectura pública (la llama el carrito, sin cuenta). De los pedidos solo se usan
// conteos para ordenar; nunca sale ningún dato de un pedido.

export interface Recommendation {
  product: Product;
  /** Página del producto. */
  href: string;
}

const MAX_CART_IDS = 50;
const MAX_RESULTS = 12;
/** Productos que se comparan (los más vendidos primero). */
const MAX_CANDIDATES = 500;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function supabaseProducts(cartIds: string[], categories: Category[]): Promise<Product[]> {
  const available = and(
    eq(products.isActive, true),
    gt(products.count, 0),
    inArray(products.categoryId, categories.map((c) => c.id)),
  );
  const rows = await db
    .select()
    .from(products)
    // Los del carrito también: de ellos salen la categoría y la marca para comparar.
    .where(cartIds.length ? or(available, inArray(products.id, cartIds)) : available)
    .orderBy(desc(products.saleCount), desc(products.createdAt))
    .limit(MAX_CANDIDATES);
  return rows.map(toProduct);
}

async function supabaseBoughtTogether(cartIds: string[]): Promise<BoughtTogether> {
  if (!cartIds.length) return new Map();
  const withCartItems = db
    .select({ id: orderItems.orderId })
    .from(orderItems)
    .where(inArray(orderItems.productId, cartIds));
  const rows = await db
    .select({ productId: orderItems.productId, n: countDistinct(orderItems.orderId) })
    .from(orderItems)
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(
      and(
        inArray(orders.status, COUNTED_STATUSES),
        inArray(orderItems.orderId, withCartItems),
        notInArray(orderItems.productId, cartIds),
      ),
    )
    .groupBy(orderItems.productId);
  return new Map(rows.map((r) => [r.productId, r.n]));
}

async function simulatedBoughtTogether(cartIds: string[]): Promise<BoughtTogether> {
  const counts = new Map<string, number>();
  // listOrders exige admin; en simulado solo está abierto en desarrollo.
  const list = await listOrders().catch(() => []);
  for (const order of list) {
    if (!COUNTED_STATUSES.includes(order.status)) continue;
    if (!order.items.some((i) => cartIds.includes(i.productId))) continue;
    for (const { productId } of order.items) counts.set(productId, (counts.get(productId) ?? 0) + 1);
  }
  return counts;
}

/** Productos sugeridos para un carrito. Con el carrito vacío: lo más vendido. */
export async function recommendAction(productIds: string[], limit: number): Promise<Recommendation[]> {
  const simulated = dataProvider === "simulated";
  const cartIds = [...new Set(productIds)].filter((id) => simulated || UUID.test(id)).slice(0, MAX_CART_IDS);
  const categories = await catalogRepository.listCategories();
  if (!categories.length) return [];

  const [list, boughtTogether] = await Promise.all([
    simulated
      ? catalogRepository.listProducts({}, { limit: 1000 }).then((page) => page.items)
      : supabaseProducts(cartIds, categories),
    simulated ? simulatedBoughtTogether(cartIds) : supabaseBoughtTogether(cartIds),
  ]);
  const size = Math.min(MAX_RESULTS, Math.max(1, Math.floor(limit) || 1));
  return rankProducts({ products: list, categories, cartIds, boughtTogether, limit: size }).map((product) => ({
    product,
    href: productHref(product.slug),
  }));
}
