// API pública de orders: pedidos sin cuenta (los crea la tienda, los gestiona el panel).
export {
  createOrderAction as createOrder,
  listOrdersAction as listOrders,
  updateOrderStatusAction as updateOrderStatus,
  salesSummaryAction as getSalesSummary,
} from "./providers/actions";
export type { SalesRange, SalesSummary, TopProduct } from "./core/sales-summary";
export type { CreateOrderResult } from "./providers/actions";
export { ORDER_STATUS_LABELS, ORDER_STATUSES, NEXT_STATUSES, COUNTED_STATUSES } from "./core/order-status";
export { validateOrderInput, phoneDigits, ORDER_LIMITS } from "./core/validate-order";
export type { OrderFieldErrors } from "./core/validate-order";
export { BOLIVIA_DEPARTMENTS, citiesOf } from "./core/bolivia";
export { shippingLines } from "./core/shipping";
export { matchesOrder } from "./core/order-filters";
export type { OrdersFilters } from "./core/order-filters";
export type { OrderGuardInput } from "./core/order-guard";
