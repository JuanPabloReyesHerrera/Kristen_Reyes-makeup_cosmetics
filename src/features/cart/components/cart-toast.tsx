"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Check, X } from "lucide-react";
import { imageSrc } from "@/shared/lib/image-src";
import { Button } from "@/shared/ui/button";
import { useCartNotice } from "../store/use-cart-notice";

/** Cuánto se ve el aviso si nadie lo toca. */
const NOTICE_MS = 4500;

interface CartToastProps {
  /** Abre el panel del carrito. */
  onViewCart: () => void;
}

/**
 * Aviso «Agregado al carrito»: abajo en el celular (donde está el pulgar) y arriba a la
 * derecha en computadora, bajo el botón del carrito. Se cierra solo a los pocos segundos;
 * tiene «Ver carrito», «Finalizar pedido» y la ✕. Lo anuncia también el lector de pantalla.
 */
export function CartToast({ onViewCart }: CartToastProps) {
  const notice = useCartNotice((s) => s.notice);
  const dismiss = useCartNotice((s) => s.dismiss);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(dismiss, NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [notice, dismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-60 flex justify-center md:inset-x-auto md:top-[calc(var(--spacing-navbar)+0.5rem)] md:right-4 md:bottom-auto"
    >
      {notice && (
        <div
          key={notice.id}
          className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-border bg-background p-3 text-foreground shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-300 md:slide-in-from-bottom-0 md:slide-in-from-top-2"
        >
          <div className="relative shrink-0">
            {notice.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imageSrc(notice.image)} alt="" className="size-12 rounded-lg bg-muted object-cover" />
            ) : (
              <div aria-hidden className="size-12 rounded-lg bg-muted" />
            )}
            <span className="absolute -right-1.5 -bottom-1.5 flex size-5 items-center justify-center rounded-full bg-success text-background ring-2 ring-background animate-in zoom-in-50 duration-300">
              <Check className="size-3" strokeWidth={3} />
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium">Agregado al carrito</p>
            <p className="truncate text-xs text-muted-foreground">
              {notice.quantity > 1 ? `${notice.quantity} × ` : ""}
              {notice.name}
            </p>
            <div className="mt-2 flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-8"
                onClick={() => {
                  dismiss();
                  onViewCart();
                }}
              >
                Ver carrito
              </Button>
              <Button asChild size="sm" className="h-8">
                <Link href="/pedido" onClick={dismiss}>
                  Finalizar pedido
                </Link>
              </Button>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Cerrar aviso"
            className="self-start"
            onClick={dismiss}
          >
            <X />
          </Button>
        </div>
      )}
    </div>
  );
}
