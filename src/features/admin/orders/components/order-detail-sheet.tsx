"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import type { Order, OrderStatus } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/shared/ui/sheet";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { NEXT_STATUSES, shippingLines } from "@/features/orders";
import { customerWhatsappLink } from "../core/customer-whatsapp";
import { OrderStatusBadge } from "./order-status-badge";

const ACTION_LABELS: Record<OrderStatus, string> = {
  confirmed: "Confirmar pedido",
  shipped: "Marcar como enviado",
  delivered: "Marcar como entregado",
  cancelled: "Cancelar pedido",
  pending: "Volver a pendiente",
};

const STOCK_NOTE: Partial<Record<OrderStatus, string>> = {
  confirmed: "Al confirmar se descuenta del stock y suma a «vendidos».",
  cancelled: "Si estaba confirmado, el stock se devuelve.",
  pending: "El stock se devuelve hasta que lo confirmes de nuevo.",
};

const dateTime = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });

interface OrderDetailSheetProps {
  order: Order | null;
  storeWhatsapp: string;
  onOpenChange: (open: boolean) => void;
  /** Devuelve el mensaje de error, o null si se cambió. */
  onChangeStatus: (order: Order, status: OrderStatus) => Promise<string | null>;
}

export function OrderDetailSheet({ order, storeWhatsapp, onOpenChange, onChangeStatus }: OrderDetailSheetProps) {
  const formatPrice = useFormatPrice();
  const [saving, setSaving] = useState<OrderStatus | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (status: OrderStatus) => {
    if (!order) return;
    if (status === "cancelled" && !confirmCancel) {
      setConfirmCancel(true);
      return;
    }
    setSaving(status);
    setError(await onChangeStatus(order, status));
    setSaving(null);
    setConfirmCancel(false);
  };

  const close = (open: boolean) => {
    if (!open) {
      setError(null);
      setConfirmCancel(false);
    }
    onOpenChange(open);
  };

  return (
    <Sheet open={order !== null} onOpenChange={close}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        {order && (
          <>
            <SheetHeader>
              <SheetTitle className="flex items-center gap-3 font-heading text-xl">
                Pedido #{order.number}
                <OrderStatusBadge status={order.status} />
              </SheetTitle>
              <SheetDescription>{dateTime.format(new Date(order.createdAt))}</SheetDescription>
            </SheetHeader>

            <div className="space-y-6 px-4 pb-6 text-sm">
              <section className="space-y-1">
                <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Clienta</h3>
                <p className="font-medium">{order.customerName}</p>
                <p className="tabular-nums">{order.customerPhone}</p>
                <p className="whitespace-pre-line">{shippingLines(order).join("\n")}</p>
                {order.notes && <p className="whitespace-pre-line text-muted-foreground">Nota: {order.notes}</p>}
                <Button asChild variant="outline" size="sm" className="mt-2">
                  <a
                    href={customerWhatsappLink(
                      order.customerPhone,
                      storeWhatsapp,
                      `Hola ${order.customerName}, te escribo por tu pedido #${order.number}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MessageCircle className="mr-1.5 h-4 w-4" />
                    Escribirle por WhatsApp
                  </a>
                </Button>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Productos</h3>
                <ul className="divide-y divide-border rounded-lg border border-border">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between gap-4 px-3 py-2">
                      <span>
                        <span className="text-muted-foreground">{item.quantity} ×</span> {item.productName}
                        <span className="block text-xs text-muted-foreground">{formatPrice(item.unitPrice)} c/u</span>
                      </span>
                      <span className="tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="flex justify-between px-3 text-base">
                  <span className="text-muted-foreground">Total</span>
                  <span className="font-semibold tabular-nums">{formatPrice(order.total)}</span>
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">Estado</h3>
                <div className="flex flex-wrap gap-2">
                  {NEXT_STATUSES[order.status].map((status) => (
                    <Button
                      key={status}
                      size="sm"
                      variant={status === "cancelled" ? "outline" : status === "pending" ? "ghost" : "default"}
                      className={status === "cancelled" ? "border-destructive/40 text-destructive hover:text-destructive" : undefined}
                      disabled={saving !== null}
                      onClick={() => change(status)}
                      title={STOCK_NOTE[status]}
                    >
                      {saving === status
                        ? "Guardando…"
                        : status === "cancelled" && confirmCancel
                          ? "¿Seguro? Toca de nuevo para cancelar"
                          : ACTION_LABELS[status]}
                    </Button>
                  ))}
                </div>
                {order.status === "pending" && (
                  <p className="text-xs text-muted-foreground">{STOCK_NOTE.confirmed}</p>
                )}
                {error && (
                  <p role="alert" className="text-sm text-destructive">
                    {error}
                  </p>
                )}
              </section>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
