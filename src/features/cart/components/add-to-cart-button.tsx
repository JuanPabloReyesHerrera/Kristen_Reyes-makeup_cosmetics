"use client";

import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import type { Product } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { useCart } from "../store/use-cart";
import { QuantitySelector } from "./quantity-selector";

interface AddToCartButtonProps {
  product: Product;
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const add = useCart((s) => s.add);
  const [qty, setQty] = useState(1);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <QuantitySelector value={qty} onChange={setQty} />
      <Button
        type="button"
        disabled={!product.isActive}
        onClick={() => {
          add(product, qty);
          setQty(1);
        }}
      >
        <ShoppingBag />
        Agregar
      </Button>
    </div>
  );
}
