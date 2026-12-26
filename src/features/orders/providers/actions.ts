"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { and, count, desc, eq, gt, gte, inArray, lt, type SQL } from "drizzle-orm";
import { db } from "@/shared/db/client";
import { orderItems, orders, products } from "@/shared/db/schema";
import { toOrder } from "@/shared/db/mappers";
import { dataProvider } from "@/shared/config/data-provider";
import { requireAdmin } from "@/shared/supabase/require-admin";
import type { CreateOrderInput, Order, OrderItem, OrderStatus } from "@/shared/domain/types";
import { catalogRepository } from "@/features/catalog";
import { canMoveTo, COUNTED_STATUSES, isOrderStatus, ORDER_STATUS_LABELS } from "../core/order-status";
import { mergeItems, normalizePhone, validateOrderInput } from "../core/validate-order";
import { matchesOrder, type OrdersFilters } from "../core/order-filters";
import { summarizeSales, type CostOf, type SalesRange, type SalesSummary } from "../core/sales-summary";
import {
  checkFormGuard,
  checkRateLimits,
  DAY_MS,
  HOUR_MS,
  type OrderGuardInput,
} from "../core/order-guard";

// Pedidos. Los dos proveedores viven en el servidor:
// simulated = en memoria del proceso (se pierde al reiniciar `pnpm dev`; no toca stock),
// supabase = tablas orders + order_items (el trigger sync_sale_count mueve ventas y stock).
// Crear es público (lo hace la tienda, sin cuenta); listar y cambiar estado exigen admin.
// Precios y nombres salen siempre de la base, nunca del navegador.

export type CreateOrderResult = { ok: true; order: Order } | { ok: false; error: string };

let simulatedOrders: Order[] = [];
let simulatedNumber = 1000;
/** Huella de la conexión de cada pedido simulado (en la base va en orders.client_hash). */
const simulatedClientHash = new Map<string, string>();
/** Costo por unidad de cada línea simulada (en la base va en order_items.unit_cost). */
const simulatedUnitCost = new Map<string, number | null>();
/**
 * El catálogo simulado no tiene costos (son solo del panel): para maquetar Ventas, cada línea
 * simulada «cuesta» el 60 % de su precio. No se usa con la base real.
 */
const SIMULATED_COST_RATIO = 0.6;

/**
 * Huella de la conexión: hash de la IP con una sal secreta. No se guarda la IP;
 * el hash solo sirve para contar pedidos seguidos desde el mismo lugar.
 */
async function clientHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "sin-ip";
  const salt = process.env.ORDER_HASH_SALT || process.env.SUPABASE_SECRET_KEY || "kristen-orders";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** Cuántos pedidos hizo esta conexión en la última hora y cuántos pendientes tiene el teléfono hoy. */
async function recentCounts(hash: string, phone: string): Promise<[number, number]> {
  const hourAgo = new Date(Date.now() - HOUR_MS);
  const dayAgo = new Date(Date.now() - DAY_MS);
  if (dataProvider === "simulated") {
    const fromClient = simulatedOrders.filter(
      (o) => simulatedClientHash.get(o.id) === hash && new Date(o.createdAt) > hourAgo,
    ).length;
    const pending = simulatedOrders.filter(
      (o) => o.customerPhone === phone && o.status === "pending" && new Date(o.createdAt) > dayAgo,
    ).length;
    return [fromClient, pending];
  }
  const [[fromClient], [pending]] = await Promise.all([
    db.select({ n: count() }).from(orders).where(and(eq(orders.clientHash, hash), gt(orders.createdAt, hourAgo))),
    db
      .select({ n: count() })
      .from(orders)
      .where(and(eq(orders.customerPhone, phone), eq(orders.status, "pending"), gt(orders.createdAt, dayAgo))),
  ]);
  return [fromClient.n, pending.n];
}

interface PricedProduct {
  id: string;
  name: string;
  price: number;
  count: number;
  isActive: boolean;
  /** Costo actual (solo servidor; nunca vuelve al navegador). */
  cost: number | null;
}

async function productsFor(ids: string[]): Promise<PricedProduct[]> {
  if (dataProvider === "simulated") {
    const { items } = await catalogRepository.listProducts({}, { limit: 1000 });
    return items
      .filter((p) => ids.includes(p.id))
      .map((p) => ({ ...p, cost: Math.round(p.price * SIMULATED_COST_RATIO * 100) / 100 }));
  }
  const rows = await db
    .select({
      id: products.id,
      name: products.name,
      price: products.price,
      count: products.count,
      isActive: products.isActive,
      cost: products.costPrice,
    })
    .from(products)
    .where(inArray(products.id, ids));
  return rows.map((r) => ({ ...r, price: parseFloat(r.price), cost: r.cost === null ? null : parseFloat(r.cost) }));
}

const unitsText = (n: number) => (n === 1 ? "1 unidad" : `${n} unidades`);

export async function createOrderAction(
  input: CreateOrderInput,
  guard: OrderGuardInput,
): Promise<CreateOrderResult> {
  const guardError = checkFormGuard(guard);
  if (guardError) return { ok: false, error: guardError };

  const errors = validateOrderInput(input);
  const firstError = Object.values(errors)[0];
  if (firstError) return { ok: false, error: firstError };

  const hash = await clientHash();
  const limitError = checkRateLimits(...(await recentCounts(hash, normalizePhone(input.customerPhone))));
  if (limitError) return { ok: false, error: limitError };

  const items = mergeItems(input.items);
  const found = await productsFor(items.map((i) => i.productId));
  const lines: Omit<OrderItem, "id">[] = [];
  // Costo de cada línea, aparte: el pedido vuelve al navegador de la clienta y no debe llevarlo.
  const lineCosts: (number | null)[] = [];
  for (const item of items) {
    const product = found.find((p) => p.id === item.productId);
    if (!product || !product.isActive)
      return { ok: false, error: "Un producto del carrito ya no está disponible. Quítalo e intenta de nuevo." };
    if (product.count < item.quantity)
      return {
        ok: false,
        error:
          product.count === 0
            ? `«${product.name}» está agotado. Quítalo del carrito para continuar.`
            : `De «${product.name}» solo quedan ${unitsText(product.count)}.`,
      };
    lines.push({ productId: product.id, productName: product.name, quantity: item.quantity, unitPrice: product.price });
    lineCosts.push(product.cost);
  }
  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
  const contact = {
    customerName: input.customerName.trim(),
    customerPhone: normalizePhone(input.customerPhone),
    shippingDepartment: input.shippingDepartment,
    shippingCity: input.shippingCity.trim(),
    shippingNeighborhood: input.shippingNeighborhood?.trim() ?? "",
    shippingAddress: input.shippingAddress.trim(),
    notes: input.notes?.trim() || null,
  };

  if (dataProvider === "simulated") {
    const now = new Date().toISOString();
    const order: Order = {
      id: crypto.randomUUID(),
      number: ++simulatedNumber,
      status: "pending",
      ...contact,
      total,
      items: lines.map((l, i) => {
        const id = crypto.randomUUID();
        simulatedUnitCost.set(id, lineCosts[i]);
        return { id, ...l };
      }),
      createdAt: now,
      updatedAt: now,
    };
    simulatedOrders = [order, ...simulatedOrders];
    simulatedClientHash.set(order.id, hash);
    return { ok: true, order };
  }

  const order = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(orders)
      .values({ ...contact, clientHash: hash, total: total.toFixed(2) })
      .returning();
    const itemRows = await tx
      .insert(orderItems)
      .values(
        lines.map((l, i) => ({
          orderId: row.id,
          ...l,
          unitPrice: l.unitPrice.toFixed(2),
          unitCost: lineCosts[i] === null ? null : lineCosts[i]!.toFixed(2),
        })),
      )
      .returning();
    return toOrder({ ...row, items: itemRows });
  });
  return { ok: true, order };
}

export async function listOrdersAction(filters: OrdersFilters = {}): Promise<Order[]> {
  await requireAdmin();
  if (dataProvider === "simulated") return simulatedOrders.filter((o) => matchesOrder(o, filters));

  const where: SQL[] = [];
  if (filters.status && filters.status !== "all") where.push(eq(orders.status, filters.status));
  const rows = await db.query.orders.findMany({
    where: where.length ? and(...where) : undefined,
    with: { items: true },
    orderBy: desc(orders.createdAt),
    limit: 500,
  });
  // La búsqueda (número, nombre o teléfono) se hace aquí: son pocos pedidos y así
  // usa exactamente la misma regla que el simulado.
  return rows.map(toOrder).filter((o) => matchesOrder(o, { search: filters.search }));
}

const validDate = (value: string | null) => {
  if (value === null) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Fecha no válida");
  return date;
};

/**
 * Costo de cada línea: el guardado al vender (order_items.unit_cost) y, en líneas anteriores
 * a ese campo, el costo actual del producto (decisión de Juan Pablo, 2026-12-20). Solo servidor.
 */
async function costLookup(items: { id: string; productId: string; unitCost: string | null }[]): Promise<CostOf> {
  const saved = new Map(items.filter((i) => i.unitCost !== null).map((i) => [i.id, parseFloat(i.unitCost!)]));
  const missing = [...new Set(items.filter((i) => i.unitCost === null).map((i) => i.productId))];
  const current = new Map<string, number>();
  if (missing.length) {
    const rows = await db
      .select({ id: products.id, cost: products.costPrice })
      .from(products)
      .where(inArray(products.id, missing));
    for (const r of rows) if (r.cost !== null) current.set(r.id, parseFloat(r.cost));
  }
  return (item) => saved.get(item.id) ?? current.get(item.productId) ?? null;
}

/** Resumen de lo vendido en el periodo (por fecha del pedido). Exige admin. */
export async function salesSummaryAction(range: SalesRange): Promise<SalesSummary> {
  await requireAdmin();
  const from = validDate(range.from);
  const to = validDate(range.to);
  if (dataProvider === "simulated")
    return summarizeSales(simulatedOrders, range, (item) => simulatedUnitCost.get(item.id) ?? null);

  const where: SQL[] = [];
  if (from) where.push(gte(orders.createdAt, from));
  if (to) where.push(lt(orders.createdAt, to));
  const rows = await db.query.orders.findMany({
    where: where.length ? and(...where) : undefined,
    with: { items: true },
  });
  return summarizeSales(rows.map(toOrder), range, await costLookup(rows.flatMap((r) => r.items)));
}

export async function updateOrderStatusAction(id: string, status: OrderStatus): Promise<Order> {
  await requireAdmin();
  if (!isOrderStatus(status)) throw new Error("Estado no válido");

  if (dataProvider === "simulated") {
    const current = simulatedOrders.find((o) => o.id === id);
    if (!current) throw new Error("Pedido no encontrado");
    if (!canMoveTo(current.status, status))
      throw new Error(`Un pedido ${ORDER_STATUS_LABELS[current.status].toLowerCase()} no puede pasar a ${ORDER_STATUS_LABELS[status].toLowerCase()}`);
    const next = { ...current, status, updatedAt: new Date().toISOString() };
    simulatedOrders = simulatedOrders.map((o) => (o.id === id ? next : o));
    return next;
  }

  const current = await db.query.orders.findFirst({ where: eq(orders.id, id), with: { items: true } });
  if (!current) throw new Error("Pedido no encontrado");
  if (!canMoveTo(current.status, status))
    throw new Error(`Un pedido ${ORDER_STATUS_LABELS[current.status].toLowerCase()} no puede pasar a ${ORDER_STATUS_LABELS[status].toLowerCase()}`);

  // Si el pedido empieza a contar, revisa el stock antes (mensaje claro en vez del error de la base).
  if (COUNTED_STATUSES.includes(status) && !COUNTED_STATUSES.includes(current.status)) {
    const stock = await productsFor(current.items.map((i) => i.productId));
    const missing = current.items.filter((i) => (stock.find((p) => p.id === i.productId)?.count ?? 0) < i.quantity);
    if (missing.length)
      throw new Error(
        `No hay stock suficiente de: ${missing.map((i) => `«${i.productName}» (pide ${i.quantity}, hay ${stock.find((p) => p.id === i.productId)?.count ?? 0})`).join(", ")}. Ajusta el stock en Productos y vuelve a intentarlo.`,
      );
  }

  try {
    await db.update(orders).set({ status }).where(eq(orders.id, id));
  } catch (error) {
    if (String((error as { constraint_name?: string }).constraint_name ?? error).includes("products_count_check"))
      throw new Error("No hay stock suficiente para confirmar este pedido. Ajusta el stock en Productos.");
    throw error;
  }
  // El trigger cambió stock y ventas: la tienda vuelve a leer.
  revalidatePath("/", "layout");
  const updated = await db.query.orders.findFirst({ where: eq(orders.id, id), with: { items: true } });
  return toOrder(updated!);
}
