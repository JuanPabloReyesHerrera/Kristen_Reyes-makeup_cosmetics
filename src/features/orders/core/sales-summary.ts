import type { Order } from "@/shared/domain/types";
import { COUNTED_STATUSES } from "./order-status";

// Resumen de lo vendido (función pura). «Vendido» = pedidos confirmados,
// enviados o entregados (los mismos que mueven stock), por fecha del pedido.

/** Periodo del resumen (ISO 8601). null = sin límite por ese lado. `to` es exclusivo. */
export interface SalesRange {
  from: string | null;
  to: string | null;
}

export interface TopProduct {
  productId: string;
  name: string;
  units: number;
  revenue: number;
}

export interface SalesSummary {
  /** Total vendido (suma de los pedidos que cuentan). */
  revenue: number;
  orders: number;
  units: number;
  averageTicket: number;
  /** Cuántos pedidos que cuentan hay en cada estado. */
  confirmed: number;
  shipped: number;
  delivered: number;
  /** Pendientes de confirmar: todavía no son venta. */
  pending: { orders: number; amount: number };
  cancelled: number;
  /** Productos más vendidos, por ingresos. */
  topProducts: TopProduct[];
}

export const TOP_PRODUCTS_LIMIT = 10;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function inRange(createdAt: string, { from, to }: SalesRange): boolean {
  const t = new Date(createdAt).getTime();
  if (from && t < new Date(from).getTime()) return false;
  if (to && t >= new Date(to).getTime()) return false;
  return true;
}

export function summarizeSales(orders: Order[], range: SalesRange): SalesSummary {
  const summary: SalesSummary = {
    revenue: 0,
    orders: 0,
    units: 0,
    averageTicket: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    pending: { orders: 0, amount: 0 },
    cancelled: 0,
    topProducts: [],
  };
  const products = new Map<string, TopProduct>();

  for (const order of orders) {
    if (!inRange(order.createdAt, range)) continue;
    if (order.status === "pending") {
      summary.pending.orders += 1;
      summary.pending.amount += order.total;
      continue;
    }
    if (order.status === "cancelled") {
      summary.cancelled += 1;
      continue;
    }
    if (!COUNTED_STATUSES.includes(order.status)) continue;
    summary[order.status as "confirmed" | "shipped" | "delivered"] += 1;
    summary.orders += 1;
    summary.revenue += order.total;
    for (const item of order.items) {
      summary.units += item.quantity;
      // Se agrupa por producto; el nombre es el que tenía al venderse (el más reciente gana).
      const current = products.get(item.productId) ?? { productId: item.productId, name: item.productName, units: 0, revenue: 0 };
      current.units += item.quantity;
      current.revenue += item.quantity * item.unitPrice;
      products.set(item.productId, current);
    }
  }

  summary.revenue = round2(summary.revenue);
  summary.pending.amount = round2(summary.pending.amount);
  summary.averageTicket = summary.orders ? round2(summary.revenue / summary.orders) : 0;
  summary.topProducts = [...products.values()]
    .map((p) => ({ ...p, revenue: round2(p.revenue) }))
    .sort((a, b) => b.revenue - a.revenue || b.units - a.units)
    .slice(0, TOP_PRODUCTS_LIMIT);
  return summary;
}
