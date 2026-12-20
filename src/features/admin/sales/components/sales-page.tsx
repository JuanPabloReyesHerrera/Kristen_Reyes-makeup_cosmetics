"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSalesSummary, type SalesSummary } from "@/features/orders";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { cn } from "@/shared/lib/utils";
import { StatCard } from "../../dashboard/components/stat-card";
import { formatPercent } from "@/features/profit";
import { periodRange, SALES_PERIODS, type SalesPeriod } from "../core/periods";

const units = (n: number) => (n === 1 ? "1 unidad" : `${n} unidades`);
const ordersText = (n: number) => (n === 1 ? "1 pedido" : `${n} pedidos`);

export function SalesPage() {
  const formatPrice = useFormatPrice();
  const [period, setPeriod] = useState<SalesPeriod>("month");
  const [result, setResult] = useState<{ period: SalesPeriod; summary: SalesSummary } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getSalesSummary(periodRange(period))
      .then((summary) => {
        if (cancelled) return;
        setResult({ period, summary });
        setError(null);
      })
      .catch(() => !cancelled && setError("No pudimos cargar las ventas."));
    return () => {
      cancelled = true;
    };
  }, [period]);

  const summary = result?.summary;
  const loading = result?.period !== period && !error;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Ventas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Cuentan los pedidos confirmados, enviados y entregados, por la fecha en que se hicieron.
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto" role="tablist" aria-label="Periodo">
        {SALES_PERIODS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={period === option.id}
            onClick={() => setPeriod(option.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-sm transition-colors",
              period === option.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-muted-foreground hover:bg-muted",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {!summary && !error && <p className="text-sm text-muted-foreground">Cargando ventas…</p>}

      {summary && (
        <div className={cn("space-y-6 transition-opacity", loading && "opacity-50")} aria-busy={loading}>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Vendido" value={formatPrice(summary.revenue)} hint={ordersText(summary.orders)} />
            <StatCard label="Unidades" value={summary.units} hint="Productos vendidos" />
            <StatCard
              label="Ticket promedio"
              value={formatPrice(summary.averageTicket)}
              hint="Por pedido vendido"
            />
            <StatCard
              label="Por confirmar"
              value={formatPrice(summary.pending.amount)}
              tone={summary.pending.orders > 0 ? "warning" : "default"}
              hint={summary.pending.orders === 1 ? "1 pedido pendiente" : `${summary.pending.orders} pedidos pendientes`}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard
              label="Ganancia"
              value={formatPrice(summary.profit.profit)}
              tone={summary.profit.profit < 0 ? "danger" : "default"}
              hint="Vendido menos lo que te costó"
            />
            <StatCard
              label="Margen"
              value={summary.profit.margin === null ? "—" : formatPercent(summary.profit.margin)}
              hint="De lo vendido con costo"
            />
            <StatCard label="Costo de lo vendido" value={formatPrice(summary.profit.cost)} />
            <StatCard
              label="Sin costo"
              value={units(summary.profit.unitsWithoutCost)}
              tone={summary.profit.unitsWithoutCost > 0 ? "warning" : "default"}
              hint={summary.profit.unitsWithoutCost > 0 ? "Pon el costo en Productos para contarlas" : "Todo lo vendido tiene costo"}
            />
          </div>

          <p className="text-sm text-muted-foreground">
            {summary.confirmed} confirmados · {summary.shipped} enviados · {summary.delivered} entregados ·{" "}
            {summary.cancelled} cancelados
          </p>

          <section className="rounded-2xl border border-border bg-card">
            <div className="flex items-center justify-between border-b border-border p-4">
              <h2 className="font-heading text-lg font-semibold">Productos más vendidos</h2>
              <Link href="/admin/orders" className="text-sm text-primary hover:underline">
                Ver pedidos →
              </Link>
            </div>
            {summary.topProducts.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">Sin ventas en este periodo.</p>
            ) : (
              <ol className="divide-y divide-border">
                {summary.topProducts.map((product, index) => (
                  <li key={product.productId} className="flex items-center gap-3 p-4 text-sm">
                    <span className="w-5 shrink-0 text-muted-foreground">{index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{product.name}</span>
                      {/* En el celular, las unidades van debajo del nombre para no cortarlo. */}
                      <span className="block text-xs text-muted-foreground sm:hidden">{units(product.units)}</span>
                    </span>
                    <span className="hidden shrink-0 text-muted-foreground sm:block">{units(product.units)}</span>
                    <span className="shrink-0 text-right sm:w-28">
                      <span className="block font-medium">{formatPrice(product.revenue)}</span>
                      <span className="block text-xs text-muted-foreground">
                        {product.profit === null ? "sin costo" : `gana ${formatPrice(product.profit)}`}
                      </span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
