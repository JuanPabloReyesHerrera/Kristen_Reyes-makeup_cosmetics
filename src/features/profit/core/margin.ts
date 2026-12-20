// Margen y avisos de precio (funciones puras). El costo solo existe en el panel:
// nada de este archivo debe usarse para pintar la tienda pública.

/** Margen mínimo por defecto (% del precio), si Kristen no eligió otro. */
export const DEFAULT_MIN_MARGIN_PERCENT = 30;

const round1 = (n: number) => Math.round(n * 10) / 10;

/** «10,2 %»: coma decimal, como se escribe en Bolivia. */
export const formatPercent = (n: number) => `${n.toLocaleString("es-BO", { maximumFractionDigits: 1 })} %`;

/** Ganancia por unidad (precio − costo). null si no hay costo. */
export function unitProfit(price: number, cost: number | null): number | null {
  if (cost === null || !Number.isFinite(cost)) return null;
  return Math.round((price - cost) * 100) / 100;
}

/** Margen como % del precio: (precio − costo) / precio. null si no hay costo o el precio es 0. */
export function marginPercent(price: number, cost: number | null): number | null {
  if (cost === null || !Number.isFinite(cost) || !(price > 0)) return null;
  return round1(((price - cost) / price) * 100);
}

export type PriceWarning =
  | { kind: "below-cost"; message: string }
  | { kind: "low-margin"; message: string };

/**
 * Aviso para el precio de venta actual (con o sin oferta) frente al costo.
 * No impide guardar (decisión de Juan Pablo, 2026-12-20): solo avisa.
 */
export function priceWarning(price: number, cost: number | null, minMarginPercent: number): PriceWarning | null {
  const margin = marginPercent(price, cost);
  if (margin === null || cost === null) return null;
  if (price < cost)
    return { kind: "below-cost", message: `Vendes por debajo del costo: pierdes ${round2(cost - price).toLocaleString("es-BO")} por unidad.` };
  if (margin < minMarginPercent)
    return { kind: "low-margin", message: `Margen de ${formatPercent(margin)}, menor que el mínimo de ${formatPercent(minMarginPercent)}.` };
  return null;
}

/** Valida el margen mínimo que escribe Kristen (0 a 95 %). Mensaje de error o null. */
export function validateMinMargin(value: number): string | null {
  if (!Number.isInteger(value) || value < 0 || value > 95) return "El margen mínimo debe ser un número entero entre 0 y 95.";
  return null;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
