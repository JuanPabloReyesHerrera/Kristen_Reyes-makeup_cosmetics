import Link from "next/link";
import { CircleCheck, MessageCircle } from "lucide-react";
import type { Order } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import { shippingLines } from "@/features/orders";
import { OrderSummary } from "./order-summary";

interface OrderConfirmationProps {
  order: Order;
  whatsappLink: string;
  /** true si el navegador bloqueó la ventana de WhatsApp. */
  popupBlocked: boolean;
}

export function OrderConfirmation({ order, whatsappLink, popupBlocked }: OrderConfirmationProps) {
  return (
    <div className="mx-auto max-w-xl space-y-8 text-center">
      <div className="space-y-3">
        <CircleCheck className="mx-auto h-12 w-12 text-primary" aria-hidden />
        <h1 className="font-heading text-3xl font-light tracking-wide md:text-4xl">
          Pedido #{order.number} registrado
        </h1>
        <p className="text-muted-foreground">
          Está <strong className="font-medium text-foreground">pendiente de confirmación</strong>. Envía el
          mensaje de WhatsApp y te confirmaremos disponibilidad y entrega.
        </p>
      </div>

      <Button asChild size="lg" className="w-full sm:w-auto">
        <a href={whatsappLink} target="_blank" rel="noopener noreferrer">
          <MessageCircle className="mr-2 h-4 w-4" />
          {popupBlocked ? "Enviar pedido por WhatsApp" : "Abrir WhatsApp de nuevo"}
        </a>
      </Button>

      <div className="text-left">
        <OrderSummary
          lines={order.items.map((i) => ({ key: i.id, name: i.productName, quantity: i.quantity, unitPrice: i.unitPrice }))}
          total={order.total}
        >
          <dl className="space-y-1 border-t border-border pt-4 text-sm">
            <div className="flex gap-2">
              <dt className="text-muted-foreground">Entrega:</dt>
              <dd className="whitespace-pre-line">{shippingLines(order).join("\n")}</dd>
            </div>
            {order.notes && (
              <div className="flex gap-2">
                <dt className="text-muted-foreground">Nota:</dt>
                <dd>{order.notes}</dd>
              </div>
            )}
          </dl>
        </OrderSummary>
      </div>

      <Button asChild variant="outline">
        <Link href="/productos/catalogo">Seguir comprando</Link>
      </Button>
    </div>
  );
}
