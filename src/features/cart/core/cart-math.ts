import type { CartItem } from "@/shared/domain/types";

/** Suma precio × cantidad de todos los items. */
export function cartTotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
}

/** Cantidad total de unidades en el carrito. */
export function cartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}
