import type { CurrencyCode, Order } from "@/shared/domain/types";
import { formatMoney } from "@/shared/lib/money";
import { shippingLines } from "@/features/orders";

/**
 * Texto del pedido para WhatsApp (función pura). Usa el pedido ya registrado:
 * número, nombres y precios como los guardó el servidor.
 */
export function buildOrderMessage(order: Order, currency?: CurrencyCode): string {
  const formatPrice = (value: number) => formatMoney(value, currency);
  const lines = order.items.map(
    (item) =>
      `• ${item.quantity} x ${item.productName} — ${formatPrice(item.unitPrice)} c/u = ${formatPrice(item.unitPrice * item.quantity)}`,
  );

  const parts = [
    `Hola, soy ${order.customerName}. Acabo de hacer el pedido #${order.number}:`,
    "",
    ...lines,
    "",
    `Total: ${formatPrice(order.total)}`,
    `Entrega: ${shippingLines(order).join("\n")}`,
  ];
  if (order.notes) parts.push(`Nota: ${order.notes}`);
  return parts.join("\n");
}

/** Enlace `wa.me` con el mensaje codificado. Deja solo los dígitos del número. */
export function orderLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
