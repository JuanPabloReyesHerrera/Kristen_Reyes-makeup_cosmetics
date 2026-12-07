import type { SalesRange } from "@/features/orders";

// Periodos del resumen de ventas. Se calculan en el navegador, con la hora de Kristen.

export const SALES_PERIODS = [
  { id: "today", label: "Hoy" },
  { id: "7d", label: "7 días" },
  { id: "30d", label: "30 días" },
  { id: "month", label: "Este mes" },
  { id: "prev-month", label: "Mes anterior" },
  { id: "all", label: "Todo" },
] as const;

export type SalesPeriod = (typeof SALES_PERIODS)[number]["id"];

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const daysAgo = (now: Date, days: number) => {
  const date = startOfDay(now);
  date.setDate(date.getDate() - days);
  return date;
};

/** Rango [from, to) del periodo; `now` se recibe para poder probarlo. */
export function periodRange(period: SalesPeriod, now: Date = new Date()): SalesRange {
  const iso = (date: Date) => date.toISOString();
  switch (period) {
    case "today":
      return { from: iso(startOfDay(now)), to: null };
    case "7d":
      return { from: iso(daysAgo(now, 6)), to: null };
    case "30d":
      return { from: iso(daysAgo(now, 29)), to: null };
    case "month":
      return { from: iso(new Date(now.getFullYear(), now.getMonth(), 1)), to: null };
    case "prev-month":
      return {
        from: iso(new Date(now.getFullYear(), now.getMonth() - 1, 1)),
        to: iso(new Date(now.getFullYear(), now.getMonth(), 1)),
      };
    case "all":
      return { from: null, to: null };
  }
}
