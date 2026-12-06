"use client";

import type { ReactNode } from "react";
import { useCurrency, useFormatPrice } from "@/shared/lib/currency-context";
import { Button } from "@/shared/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { buildOrderMessage, orderLink } from "../core/order-message";
import { useHydrated } from "../hooks/use-hydrated";
import { selectTotal, useCart } from "../store/use-cart";
import { CartLineItem } from "./cart-line-item";
import { useOrderPhone } from "./order-phone-provider";

interface CartDrawerProps {
  /** Elemento que abre el drawer (se usa con `asChild`). */
  trigger: ReactNode;
}

export function CartDrawer({ trigger }: CartDrawerProps) {
  const hydrated = useHydrated();
  const storeItems = useCart((s) => s.items);
  const storeTotal = useCart(selectTotal);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const clear = useCart((s) => s.clear);

  const items = hydrated ? storeItems : [];
  const total = hydrated ? storeTotal : 0;
  const orderPhone = useOrderPhone();
  const currency = useCurrency();
  const formatPrice = useFormatPrice();
  const hasPhone = orderPhone.replace(/\D/g, "").length > 0;
  const canOrder = items.length > 0 && hasPhone;

  return (
    <Sheet>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent side="right" className="bg-background">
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
            <Button asChild size="lg">
              <a
                href={orderLink(orderPhone, buildOrderMessage(items, {}, currency))}
                target="_blank"
                rel="noopener noreferrer"
              >
                Pedir por WhatsApp
              </a>
            </Button>
          ) : (
            <Button size="lg" disabled>
              Pedir por WhatsApp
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
