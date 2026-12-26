"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ShoppingBag, Zap } from "lucide-react";
import type { Product } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { useCart } from "../store/use-cart";
import { useCartNotice } from "../store/use-cart-notice";
import { QuantitySelector } from "./quantity-selector";

/** Cuánto dura el «Agregado» en el botón. */
const ADDED_MS = 1500;

interface AddToCartButtonProps {
  product: Product;
  /**
   * Ficha del producto: añade «Comprar ahora», que deja el producto en el carrito con la
   * cantidad elegida y lleva a /pedido. En las tarjetas no va (no hay espacio).
   */
  buyNow?: boolean;
}

export function AddToCartButton({ product, buyNow = false }: AddToCartButtonProps) {
  const router = useRouter();
  const add = useCart((s) => s.add);
  const setQuantity = useCart((s) => s.setQuantity);
  const notify = useCartNotice((s) => s.show);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), ADDED_MS);
    return () => window.clearTimeout(timer);
  }, [added]);

  const addToCart = () => {
    add(product, qty);
    notify(product, qty);
    setQty(1);
    setAdded(true);
  };

  // Si ya estaba en el carrito con esa cantidad o más, no suma otra vez: así un doble toque o
  // volver atrás y tocar de nuevo no duplica el pedido.
  const buyNowClick = () => {
    const existing = useCart.getState().items.find((i) => i.product.id === product.id);
    if (!existing) add(product, qty);
    else if (existing.quantity < qty) setQuantity(product.id, qty);
    router.push("/pedido");
  };

  const addLabel = added ? "Agregado" : buyNow ? "Agregar al carrito" : "Agregar";
  const addButton = (
    <Button
      type="button"
      variant={buyNow ? "outline" : "default"}
      size={buyNow ? "lg" : "default"}
      disabled={!product.isActive}
      onClick={addToCart}
      className={buyNow ? "flex-1" : undefined}
    >
      {added ? <Check className="animate-in zoom-in-50 duration-200" /> : <ShoppingBag />}
      {addLabel}
    </Button>
  );

  if (!buyNow) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <QuantitySelector value={qty} onChange={setQty} />
        {addButton}
      </div>
    );
  }

  return (
    <div className="w-full max-w-md space-y-3">
      <div className="flex items-center gap-2">
        <QuantitySelector value={qty} onChange={setQty} />
        {addButton}
      </div>
      <Button type="button" size="lg" className="w-full" disabled={!product.isActive} onClick={buyNowClick}>
        <Zap />
        Comprar ahora
      </Button>
    </div>
  );
}
