import type { Order } from "@/shared/domain/types";

type Shipping = Pick<Order, "shippingAddress" | "shippingNeighborhood" | "shippingCity" | "shippingDepartment">;

/**
 * Entrega en líneas: dirección, barrio o zona, y «Ciudad, Departamento». La usan el
 * mensaje de WhatsApp, la confirmación y el panel. Los pedidos anteriores a estos
 * campos los tienen vacíos y solo muestran la dirección.
 */
export function shippingLines(order: Shipping): string[] {
  return [
    order.shippingAddress,
    order.shippingNeighborhood && `Barrio o zona: ${order.shippingNeighborhood}`,
    [order.shippingCity, order.shippingDepartment].filter(Boolean).join(", "),
  ].filter(Boolean);
}
