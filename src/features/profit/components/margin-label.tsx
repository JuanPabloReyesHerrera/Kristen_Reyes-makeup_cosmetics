import { formatPercent, marginPercent, priceWarning } from "../core/margin";

interface MarginLabelProps {
  price: number;
  cost: number | null;
  minMarginPercent: number;
}

/** Margen corto para una tabla: «35 %», en color si está bajo o en pérdida; «—» sin costo. */
export function MarginLabel({ price, cost, minMarginPercent }: MarginLabelProps) {
  const margin = marginPercent(price, cost);
  if (margin === null) return <span className="text-muted-foreground" title="Sin costo">—</span>;
  const warning = priceWarning(price, cost, minMarginPercent);
  const tone = !warning ? "" : warning.kind === "below-cost" ? "text-destructive" : "text-warning";
  return <span className={tone} title={warning?.message}>{formatPercent(margin)}</span>;
}
