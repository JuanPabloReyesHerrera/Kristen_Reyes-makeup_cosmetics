import type { ReactNode } from "react";
import { useFormatPrice } from "@/shared/lib/currency-context";

interface SummaryLine {
  key: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

interface OrderSummaryProps {
  lines: SummaryLine[];
  total: number;
  /** Contenido al pie (botón, avisos). */
  children?: ReactNode;
}

/** Resumen de productos y total (lo usan la confirmación y el pedido ya registrado). */
export function OrderSummary({ lines, total, children }: OrderSummaryProps) {
  const formatPrice = useFormatPrice();
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-5 text-card-foreground">
      <h2 className="font-heading text-xl font-light tracking-wide">Tu pedido</h2>
      <ul className="divide-y divide-border text-sm">
        {lines.map((line) => (
          <li key={line.key} className="flex items-start justify-between gap-4 py-2.5">
            <span>
              <span className="text-muted-foreground">{line.quantity} ×</span> {line.name}
            </span>
            <span className="shrink-0 tabular-nums">{formatPrice(line.unitPrice * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between border-t border-border pt-4 text-base">
        <span className="text-muted-foreground">Total</span>
        <span className="font-semibold tabular-nums text-primary">{formatPrice(total)}</span>
      </div>
      {children}
    </div>
  );
}
