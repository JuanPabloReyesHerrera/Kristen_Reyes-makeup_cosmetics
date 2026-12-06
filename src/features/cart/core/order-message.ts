import type { CartItem, CurrencyCode } from "@/shared/domain/types";
import { formatMoney } from "@/shared/lib/money";
import { cartTotal } from "./cart-math";

export interface OrderDetails {
  customerName?: string;
  notes?: string;
}

/** Texto del pedido para WhatsApp (función pura). */
export function buildOrderMessage(
  items: CartItem[],
  { customerName, notes }: OrderDetails = {},
  currency?: CurrencyCode,
): string {
  const formatPrice = (value: number) => formatMoney(value, currency);
  const lines = items.map(
    ({ product, quantity }) =>
      `• ${quantity} x ${product.name}${product.marca ? ` (${product.marca})` : ""} — ${formatPrice(product.price)} c/u = ${formatPrice(product.price * quantity)}`,
  );

  const parts = [
    "Hola, quiero hacer este pedido:",
    "",
    ...lines,
    "",
    `Total: ${formatPrice(cartTotal(items))}`,
  ];

  const name = customerName?.trim();
  const note = notes?.trim();
  if (name) parts.push(`Nombre: ${name}`);
  if (note) parts.push(`Notas: ${note}`);

  return parts.join("\n");
}

/** Enlace `wa.me` con el mensaje codificado. Deja solo los dígitos del número. */
export function orderLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
