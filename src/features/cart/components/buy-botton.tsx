"use client";

import { useState } from "react";
import { useHydrated } from "../hooks/use-hydrated";
import { selectCount, useCart } from "../store/use-cart";
import { CartButtonView } from "./cart-button-view";
import { CartDrawer } from "./cart-drawer";
import { CartToast } from "./cart-toast";

/** Botón de la navbar: abre el carrito, muestra cuántas unidades hay y el aviso al agregar. */
export default function BuyBotton() {
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const [open, setOpen] = useState(false);
  return (
    <>
      <CartDrawer
        open={open}
        onOpenChange={setOpen}
        trigger={<CartButtonView count={hydrated ? count : 0} />}
      />
      <CartToast onViewCart={() => setOpen(true)} />
    </>
  );
}
