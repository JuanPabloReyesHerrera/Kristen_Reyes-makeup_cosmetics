"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductFull } from "@/shared/domain/types";
import type {
  CatalogFilters,
  CatalogRepository,
} from "../core/catalog-repository";
import { catalogRepository } from "../providers";

interface UseCatalogOptions {
  /** Debe ser estable (useMemo): cada objeto nuevo reinicia la lista. */
  filters: CatalogFilters;
  limit?: number;
  repository?: CatalogRepository;
}

interface LoadedPage {
  filters: CatalogFilters;
  items: ProductFull[];
  nextCursor: string | null;
  error: string | null;
}

const ERROR_TEXT = "No pudimos cargar los productos. Intenta de nuevo.";

/**
 * Lista paginada del catálogo para scroll infinito.
 * Protección contra resultados viejos: cada cambio de filtros sube `versionRef`
 * y las respuestas de una versión anterior se descartan.
 */
export const useCatalog = ({
  filters,
  limit = 12,
  repository = catalogRepository,
}: UseCatalogOptions) => {
  const versionRef = useRef(0);
  const [page, setPage] = useState<LoadedPage | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  // Primera página cada vez que cambian los filtros.
  useEffect(() => {
    const version = ++versionRef.current;
    repository
      .listProducts(filters, { limit })
      .then(({ items, nextCursor }) => {
        if (version !== versionRef.current) return;
        setPage({ filters, items, nextCursor, error: null });
      })
      .catch(() => {
        if (version !== versionRef.current) return;
        setPage({ filters, items: [], nextCursor: null, error: ERROR_TEXT });
      });
  }, [filters, limit, repository]);

  const isCurrent = page?.filters === filters;
  const isLoading = !isCurrent;
  const nextCursor = isCurrent ? page.nextCursor : null;

  const loadMore = useCallback(() => {
    if (isLoading || loadingMore || !nextCursor) return;
    const version = versionRef.current;
    setLoadingMore(true);
    repository
      .listProducts(filters, { cursor: nextCursor, limit })
      .then((res) => {
        if (version !== versionRef.current) return;
        setPage((prev) =>
          prev && prev.filters === filters
            ? { ...prev, items: [...prev.items, ...res.items], nextCursor: res.nextCursor, error: null }
            : prev,
        );
      })
      .catch(() => {
        if (version !== versionRef.current) return;
        setPage((prev) => (prev ? { ...prev, error: ERROR_TEXT } : prev));
      })
      .finally(() => setLoadingMore(false));
  }, [filters, isLoading, limit, loadingMore, nextCursor, repository]);

  return {
    items: isCurrent ? page.items : [],
    error: isCurrent ? page.error : null,
    isLoading,
    isLoadingMore: loadingMore,
    hasMore: nextCursor !== null,
    loadMore,
  };
};
