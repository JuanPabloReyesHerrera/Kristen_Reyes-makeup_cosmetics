"use client";

import { useEffect, useState } from "react";
import type { Category, ProductFull } from "@/shared/domain/types";
import { productsRepository } from "../../products/providers";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { categoryLabel } from "../../categories/core/category-tree";
import { buildSummary, LOW_STOCK_THRESHOLD, type DashboardSummary } from "../core/summary";
import { StatCard } from "./stat-card";
import { SummaryList } from "./summary-list";

const productName = (product: ProductFull) => (
  <span className="min-w-0">
    <span className="block truncate font-medium">{product.name}</span>
    {product.marca && <span className="block truncate text-xs text-muted-foreground">{product.marca}</span>}
  </span>
);

const dateFormatter = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short" });

export function DashboardPage() {
  const repository = productsRepository;
  const formatPrice = useFormatPrice();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([repository.list(), repository.listCategories()])
      .then(([products, categoryList]) => {
        if (cancelled) return;
        setCategories(categoryList);
        setSummary(buildSummary(products, categoryList));
      })
      .catch(() => !cancelled && setError("No pudimos cargar el resumen."));
    return () => {
      cancelled = true;
    };
  }, [repository]);

  if (error) return <p className="text-sm text-destructive">{error}</p>;
  if (!summary) return <p className="text-sm text-muted-foreground">Cargando resumen…</p>;

  const { totals } = summary;
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Resumen</h1>
        <p className="mt-1 text-sm text-muted-foreground">Cómo está tu tienda hoy.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Productos activos" value={totals.active} hint={`${totals.inactive} inactivos`} />
        <StatCard
          label="Agotados"
          value={totals.outOfStock}
          tone={totals.outOfStock > 0 ? "danger" : "default"}
          hint="Activos con stock 0"
        />
        <StatCard
          label="Poco stock"
          value={totals.lowStock}
          tone={totals.lowStock > 0 ? "warning" : "default"}
          hint={`Entre 1 y ${LOW_STOCK_THRESHOLD} unidades`}
        />
        <StatCard
          label="Valor del inventario"
          value={formatPrice(totals.stockValue)}
          hint={`${totals.categories} categorías activas`}
        />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <SummaryList
          title="Para reponer"
          items={summary.needsRestock}
          empty="Todo tiene stock suficiente."
          getKey={(p) => p.id}
          href="/admin/products"
          renderItem={(p) => (
            <>
              {productName(p)}
              <span className={p.count === 0 ? "shrink-0 text-destructive" : "shrink-0 text-amber-600"}>
                {p.count === 0 ? "Agotado" : `${p.count} en stock`}
              </span>
            </>
          )}
        />
        <SummaryList
          title="Más vendidos"
          items={summary.bestSellers}
          empty="Aún no hay ventas registradas."
          getKey={(p) => p.id}
          renderItem={(p) => (
            <>
              {productName(p)}
              <span className="shrink-0 text-muted-foreground">{p.saleCount} vendidos</span>
            </>
          )}
        />
        <SummaryList
          title="Últimos agregados"
          items={summary.latest}
          empty="Aún no hay productos."
          getKey={(p) => p.id}
          href="/admin/products"
          renderItem={(p) => (
            <>
              {productName(p)}
              <span className="shrink-0 text-xs text-muted-foreground">
                {p.isActive ? "" : "Inactivo · "}
                {dateFormatter.format(new Date(p.createdAt))}
              </span>
            </>
          )}
        />
        <SummaryList
          title="Categorías sin productos"
          items={summary.emptyCategories}
          empty="Todas las categorías activas tienen productos."
          getKey={(c) => c.id}
          href="/admin/categories"
          renderItem={(c) => <span>{categoryLabel(c, categories)}</span>}
        />
      </div>
    </div>
  );
}
