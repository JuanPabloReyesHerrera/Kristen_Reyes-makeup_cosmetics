"use client";

import Image from "next/image";
import { cn } from "@/shared/lib/utils";
import { imageSrc } from "../../core/image-src";
import { useMemo, useState, type ReactNode } from "react";
import type { Category } from "@/shared/domain/types";
import { Button } from "@/shared/ui/button";
import type { CatalogFilters } from "../../core/catalog-repository";
import { useCatalog } from "../../hooks/use-catalog";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import {
  ALL_CATEGORIES,
  CatalogFiltersBar,
  type CatalogFiltersValue,
} from "./catalog-filters";
import { LoadMoreSentinel } from "./load-more-sentinel";
import { ProductGrid, ProductGridSkeleton } from "./product-grid";

interface CatalogPageProps {
  categories: Category[];
  title?: string;
  subtitle?: string;
  /** Fija la categoría (con sus subcategorías) y oculta el selector. */
  fixedCategoryId?: string;
  /** Solo productos en oferta. */
  onSale?: boolean;
  /** Contenido entre el título y los filtros (p. ej. subcategorías). */
  children?: ReactNode;
  /** Texto cuando no hay ningún producto sin filtros. */
  emptyText?: string;
  /** Foto de cabecera (p. ej. la de la categoría); sin ella, solo el título. */
  image?: string | null;
}

const INITIAL: CatalogFiltersValue = {
  categoryId: ALL_CATEGORIES,
  search: "",
  minPrice: "",
  maxPrice: "",
};

const toPrice = (text: string): number | undefined => {
  if (text.trim() === "") return undefined;
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
};

export const CatalogPage = ({
  categories,
  title = "Catálogo",
  subtitle = "Todos los productos",
  fixedCategoryId,
  onSale,
  children,
  emptyText = "No hay productos con estos filtros.",
  image,
}: CatalogPageProps) => {
  const [form, setForm] = useState<CatalogFiltersValue>(INITIAL);

  // La categoría se aplica al momento; texto y precios con debounce.
  const search = useDebouncedValue(form.search.trim(), 350);
  const minPrice = useDebouncedValue(form.minPrice, 350);
  const maxPrice = useDebouncedValue(form.maxPrice, 350);

  const filters = useMemo<CatalogFilters>(
    () => ({
      categoryId:
        fixedCategoryId ?? (form.categoryId === ALL_CATEGORIES ? undefined : form.categoryId),
      search: search || undefined,
      minPrice: toPrice(minPrice),
      maxPrice: toPrice(maxPrice),
      onSale: onSale || undefined,
    }),
    [fixedCategoryId, form.categoryId, search, minPrice, maxPrice, onSale],
  );

  const { items, error, isLoading, isLoadingMore, hasMore, loadMore } =
    useCatalog({ filters });

  return (
    <main className="mx-auto w-full max-w-400 px-4 py-24 md:px-8 md:py-32">
      <header
        className={cn(
          "relative isolate mb-10 space-y-2 overflow-hidden text-center",
          image && "flex min-h-56 flex-col items-center justify-center rounded-sm px-4 py-12 md:min-h-72",
        )}
      >
        {image && (
          <>
            <Image src={imageSrc(image)} alt="" fill priority sizes="100vw" className="-z-10 object-cover" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-background/70" />
          </>
        )}
        <h1 className="font-heading text-4xl font-light tracking-wide text-foreground md:text-6xl">
          {title}
        </h1>
        <p className="text-sm font-light uppercase tracking-widest text-muted-foreground md:text-base">
          {subtitle}
        </p>
      </header>

      {children}

      <section aria-label="Filtros" className="mb-10">
        <CatalogFiltersBar
          categories={categories}
          value={form}
          onChange={setForm}
          showCategory={!fixedCategoryId}
        />
      </section>

      <section aria-label="Productos" aria-busy={isLoading || isLoadingMore}>
        {isLoading ? (
          <ProductGridSkeleton />
        ) : items.length > 0 ? (
          <ProductGrid products={items} aboveFold />
        ) : (
          !error && (
            <p className="py-16 text-center text-muted-foreground">
              {filters.search || filters.minPrice !== undefined || filters.maxPrice !== undefined
                ? "No hay productos con estos filtros."
                : emptyText}
            </p>
          )
        )}

        {error && (
          <div className="flex flex-col items-center gap-3 py-8 text-center">
            <p className="text-destructive">{error}</p>
            {hasMore && (
              <Button type="button" variant="outline" onClick={loadMore}>
                Reintentar
              </Button>
            )}
          </div>
        )}

        {isLoadingMore && (
          <p className="py-8 text-center text-sm text-muted-foreground">Cargando más…</p>
        )}

        {hasMore && <LoadMoreSentinel onVisible={loadMore} disabled={!!error} />}
      </section>
    </main>
  );
};
