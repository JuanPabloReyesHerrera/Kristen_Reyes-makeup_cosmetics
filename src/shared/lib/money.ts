import type { CurrencyCode } from "@/shared/domain/types";

// Monedas disponibles en «Datos de la tienda». El precio se guarda como número
// sin moneda: cambiar la moneda solo cambia cómo se muestra, no convierte valores.

export const CURRENCIES: { code: CurrencyCode; label: string; locale: string }[] = [
  { code: "BOB", label: "Boliviano (Bs)", locale: "es-BO" },
  { code: "USD", label: "Dólar estadounidense (US$)", locale: "en-US" },
  { code: "COP", label: "Peso colombiano ($)", locale: "es-CO" },
  { code: "PEN", label: "Sol peruano (S/)", locale: "es-PE" },
  { code: "ARS", label: "Peso argentino ($)", locale: "es-AR" },
  { code: "CLP", label: "Peso chileno ($)", locale: "es-CL" },
  { code: "MXN", label: "Peso mexicano ($)", locale: "es-MX" },
  { code: "EUR", label: "Euro (€)", locale: "es-ES" },
];

export const DEFAULT_CURRENCY: CurrencyCode = "BOB";

export const isCurrencyCode = (value: string): value is CurrencyCode =>
  CURRENCIES.some((c) => c.code === value);

const formatters = new Map<CurrencyCode, Intl.NumberFormat>();

/** «Bs 120», «Bs 120,50». Sin decimales cuando el valor es entero. */
export function formatMoney(value: number, currency: CurrencyCode = DEFAULT_CURRENCY): string {
  let formatter = formatters.get(currency);
  if (!formatter) {
    const locale = CURRENCIES.find((c) => c.code === currency)?.locale ?? "es-BO";
    formatter = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      trailingZeroDisplay: "stripIfInteger",
    } as Intl.NumberFormatOptions);
    formatters.set(currency, formatter);
  }
  return formatter.format(value);
}

/**
 * Descuento redondeado (ej. 25 para −25 %) si compareAtPrice es mayor que price;
 * null si no hay oferta.
 */
export function discountPercent(price: number, compareAtPrice: number | null | undefined): number | null {
  if (!compareAtPrice || !Number.isFinite(compareAtPrice) || !(price > 0) || compareAtPrice <= price) return null;
  const percent = Math.round((1 - price / compareAtPrice) * 100);
  return percent > 0 ? percent : null;
}
