import type { ProductFull } from "@/shared/domain/types";
import { ProductCard } from "../ui/product-card";

/** Una fila en escritorio, dos en móvil. */
const EAGER_IMAGES = 4;

interface ProductGridProps {
  products: ProductFull[];
  /** La cuadrícula se ve al abrir la página: sus primeras fotos cargan sin esperar. */
  aboveFold?: boolean;
}

export const ProductGrid = ({ products, aboveFold = false }: ProductGridProps) => (
  <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
    {products.map((product, index) => (
      <li key={product.id}>
        <ProductCard
          product={product}
          index={index}
          layout="grid"
          eager={aboveFold && index < EAGER_IMAGES}
        />
      </li>
    ))}
  </ul>
);

/** Esqueleto mientras carga la primera página. */
export const ProductGridSkeleton = ({ count = 8 }: { count?: number }) => (
  <ul
    aria-hidden
    className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
  >
    {Array.from({ length: count }, (_, i) => (
      <li key={i} className="space-y-3">
        <div className="aspect-3/4 animate-pulse rounded-sm bg-muted" />
        <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
      </li>
    ))}
  </ul>
);
