"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { useHydrated } from "../hooks/use-hydrated";
import { selectTotal, useCart } from "../store/use-cart";
import { CartLineItem } from "./cart-line-item";
import { CartRecommendations } from "./cart-recommendations";
import { useOrderPhone } from "./order-phone-provider";

interface CartDrawerProps {
  /** Elemento que abre el drawer (se usa con `asChild`). */
  trigger: ReactNode;
  /** Opcional: para abrirlo desde fuera (el aviso «Agregado al carrito»). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CartDrawer({ trigger, open, onOpenChange }: CartDrawerProps) {
  const hydrated = useHydrated();
  const storeItems = useCart((s) => s.items);
  const storeTotal = useCart(selectTotal);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const items = hydrated ? storeItems : [];
  const total = hydrated ? storeTotal : 0;
  const orderPhone = useOrderPhone();
  const formatPrice = useFormatPrice();
  const hasPhone = orderPhone.replace(/\D/g, "").length > 0;
  const canOrder = items.length > 0 && hasPhone;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="right" className="bg-background data-[side=right]:w-[88%]">
        <SheetHeader>
          <SheetTitle>Tu carrito</SheetTitle>
          <SheetDescription>
            El pedido se envía por WhatsApp. No se cobra nada en la página.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          {items.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              Tu carrito está vacío.
            </p>
          ) : (
            <ul className="divide-y divide-border">
              {items.map((item) => (
                <CartLineItem
                  key={item.product.id}
                  item={item}
                  onQuantityChange={(qty) => setQuantity(item.product.id, qty)}
                  onRemove={() => remove(item.product.id)}
                />
              ))}
            </ul>
          )}
          <CartRecommendations />
        </div>

        <SheetFooter className="border-t border-border">
          <div className="flex items-center justify-between text-base">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold text-primary">{formatPrice(total)}</span>
          </div>

          {!hasPhone && (
            <p role="alert" className="text-xs text-destructive">
              Los pedidos por WhatsApp no están disponibles en este momento.
            </p>
          )}

          {canOrder ? (
            <SheetClose asChild>
              <Button asChild size="lg">
                <Link href="/pedido">Continuar con el pedido</Link>
              </Button>
            </SheetClose>
          ) : (
            <Button size="lg" disabled>
              Continuar con el pedido
            </Button>
          )}

          {items.length > 0 && (
            <Button variant="ghost" size="sm" onClick={clear}>
              Vaciar carrito
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
