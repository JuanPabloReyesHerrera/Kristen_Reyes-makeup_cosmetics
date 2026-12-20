import type { Order, OrderItem } from "@/shared/domain/types";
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
  /** Ganancia de este producto; null si ninguna de sus ventas tiene costo. */
  profit: number | null;
}

/**
 * Costo por unidad de una línea vendida, o null si no se sabe. Lo da el servidor (solo panel):
 * el costo guardado en la línea y, si falta, el costo actual del producto (decisión 1B).
 */
export type CostOf = (item: OrderItem) => number | null;

export interface ProfitSummary {
  /** Vendido de las líneas con costo (base de la ganancia y el margen). */
  revenueWithCost: number;
  cost: number;
  /** revenueWithCost − cost. */
  profit: number;
  /** % de revenueWithCost; null si no hay ventas con costo. */
  margin: number | null;
  /** Unidades vendidas cuyo producto no tiene costo: quedan fuera de la ganancia. */
  unitsWithoutCost: number;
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
  profit: ProfitSummary;
}

export const TOP_PRODUCTS_LIMIT = 10;

const round2 = (n: number) => Math.round(n * 100) / 100;

export function inRange(createdAt: string, { from, to }: SalesRange): boolean {
  const t = new Date(createdAt).getTime();
  if (from && t < new Date(from).getTime()) return false;
  if (to && t >= new Date(to).getTime()) return false;
  return true;
}

const noCost: CostOf = () => null;

export function summarizeSales(orders: Order[], range: SalesRange, costOf: CostOf = noCost): SalesSummary {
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
    profit: { revenueWithCost: 0, cost: 0, profit: 0, margin: null, unitsWithoutCost: 0 },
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
      const current = products.get(item.productId) ?? { productId: item.productId, name: item.productName, units: 0, revenue: 0, profit: null };
      current.units += item.quantity;
      current.revenue += item.quantity * item.unitPrice;
      const unitCost = costOf(item);
      if (unitCost === null) {
        summary.profit.unitsWithoutCost += item.quantity;
      } else {
        const lineProfit = item.quantity * (item.unitPrice - unitCost);
        summary.profit.revenueWithCost += item.quantity * item.unitPrice;
        summary.profit.cost += item.quantity * unitCost;
        current.profit = (current.profit ?? 0) + lineProfit;
      }
      products.set(item.productId, current);
    }
  }

  summary.revenue = round2(summary.revenue);
  summary.pending.amount = round2(summary.pending.amount);
  summary.averageTicket = summary.orders ? round2(summary.revenue / summary.orders) : 0;
  const { profit } = summary;
  profit.revenueWithCost = round2(profit.revenueWithCost);
  profit.cost = round2(profit.cost);
  profit.profit = round2(profit.revenueWithCost - profit.cost);
  profit.margin = profit.revenueWithCost > 0 ? Math.round((profit.profit / profit.revenueWithCost) * 1000) / 10 : null;
  summary.topProducts = [...products.values()]
    .map((p) => ({ ...p, revenue: round2(p.revenue), profit: p.profit === null ? null : round2(p.profit) }))
    .sort((a, b) => b.revenue - a.revenue || b.units - a.units)
    .slice(0, TOP_PRODUCTS_LIMIT);
  return summary;
}
