"use client";

import { useHydrated } from "../hooks/use-hydrated";
import { selectCount, useCart } from "../store/use-cart";
import { CartButtonView } from "./cart-button-view";
import { CartDrawer } from "./cart-drawer";

/** Botón de la navbar: abre el carrito y muestra cuántas unidades hay. */
export default function BuyBotton() {
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  return <CartDrawer trigger={<CartButtonView count={hydrated ? count : 0} />} />;
}
