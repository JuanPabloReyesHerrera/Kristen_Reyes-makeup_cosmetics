import type { OrderStatus } from "@/shared/domain/types";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmado",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const ORDER_STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];

/** Estados en los que el pedido «cuenta»: suma ventas y descuenta stock (trigger sync_sale_count). */
export const COUNTED_STATUSES: OrderStatus[] = ["confirmed", "shipped", "delivered"];

/** A qué estados puede pasar un pedido desde cada estado (botones del panel). */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "delivered", "pending", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: ["cancelled"],
  cancelled: ["pending"],
};

export const canMoveTo = (from: OrderStatus, to: OrderStatus) => NEXT_STATUSES[from].includes(to);

export const isOrderStatus = (value: string): value is OrderStatus => value in ORDER_STATUS_LABELS;
