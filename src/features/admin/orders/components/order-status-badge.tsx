import type { OrderStatus } from "@/shared/domain/types";
import { cn } from "@/shared/lib/utils";
import { ORDER_STATUS_LABELS } from "@/features/orders";

// Solo tokens del tema (primary, accent, muted, destructive): si cambia la paleta, cambian solos.
const STYLES: Record<OrderStatus, string> = {
  pending: "border-primary text-primary",
  confirmed: "border-transparent bg-primary text-primary-foreground",
  shipped: "border-transparent bg-accent text-accent-foreground",
  delivered: "border-border bg-muted text-foreground",
  cancelled: "border-destructive/40 text-destructive line-through decoration-1",
};

export function OrderStatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        STYLES[status],
        className,
      )}
    >
      {ORDER_STATUS_LABELS[status]}
    </span>
  );
}
