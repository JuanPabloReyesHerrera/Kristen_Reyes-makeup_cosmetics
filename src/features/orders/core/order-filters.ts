import type { Order, OrderStatus } from "@/shared/domain/types";
import { phoneDigits } from "./validate-order";

export interface OrdersFilters {
  status?: OrderStatus | "all";
  /** Número de pedido (con o sin #), nombre o teléfono. */
  search?: string;
}

/** Filtro de pedidos (función pura; la usa el proveedor simulado y sirve de referencia). */
export function matchesOrder(order: Order, { status = "all", search = "" }: OrdersFilters): boolean {
  if (status !== "all" && order.status !== status) return false;
  const q = search.trim().toLowerCase().replace(/^#/, "");
  if (!q) return true;
  if (/^\d+$/.test(q) && String(order.number).includes(q)) return true;
  if (order.customerName.toLowerCase().includes(q)) return true;
  const digits = phoneDigits(q);
  return digits.length >= 3 && phoneDigits(order.customerPhone).includes(digits);
}
