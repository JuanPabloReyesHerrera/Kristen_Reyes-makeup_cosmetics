import { formatPercent, marginPercent, priceWarning } from "../core/margin";

interface PriceWarningTextProps {
  price: number;
  cost: number | null;
  minMarginPercent: number;
}

/** Margen del precio actual y, si toca, el aviso (avisa, no impide guardar). Solo panel. */
export function PriceWarningText({ price, cost, minMarginPercent }: PriceWarningTextProps) {
  const margin = marginPercent(price, cost);
  if (margin === null) return null;
  const warning = priceWarning(price, cost, minMarginPercent);
  if (warning)
    return (
      <p role="status" className={`mt-1 text-xs ${warning.kind === "below-cost" ? "text-destructive" : "text-warning"}`}>
        {warning.message}
      </p>
    );
  return <p className="mt-1 text-xs text-muted-foreground">Margen: {formatPercent(margin)}</p>;
}
