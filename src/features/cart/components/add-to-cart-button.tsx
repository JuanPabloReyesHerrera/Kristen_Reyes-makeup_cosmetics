"use client";

import { useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { useCart } from "../store/use-cart";
import { useCartNotice } from "../store/use-cart-notice";
import { QuantitySelector } from "./quantity-selector";

/** Cuánto dura el «Agregado» en el botón. */
const ADDED_MS = 1500;

interface AddToCartButtonProps {
  product: Product;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const add = useCart((s) => s.add);
  const notify = useCartNotice((s) => s.show);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), ADDED_MS);
    return () => window.clearTimeout(timer);
  }, [added]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <QuantitySelector value={qty} onChange={setQty} />
      <Button
        type="button"
        disabled={!product.isActive}
        onClick={() => {
          add(product, qty);
          notify(product, qty);
          setQty(1);
          setAdded(true);
        }}
      >
        {added ? <Check className="animate-in zoom-in-50 duration-200" /> : <ShoppingBag />}
        {added ? "Agregado" : "Agregar"}
      </Button>
    </div>
  );
}
