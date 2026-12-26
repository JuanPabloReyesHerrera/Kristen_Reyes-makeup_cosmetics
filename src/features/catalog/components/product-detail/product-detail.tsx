import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AddToCartButton } from "@/features/cart";
import type { Category, ProductFull } from "@/shared/domain/types";
import { categoryHref } from "../../core/routes";
import { ProductPrice } from "../ui/product-price";
import { ProductGrid } from "../catalog-page/product-grid";
import { ProductGallery } from "./product-gallery";

const LOW_STOCK = 3;

interface ProductDetailProps {
  product: ProductFull;
  /** Categorías visibles, para la ruta de navegación (principal › sub). */
  categories: Category[];
  related: ProductFull[];
}

export function ProductDetail({ product, categories, related }: ProductDetailProps) {
  const category = categories.find((c) => c.id === product.categoryId) ?? product.category;
  const parent = category?.parentId ? categories.find((c) => c.id === category.parentId) : null;
  const images = product.images.length ? product.images : product.cover ? [product.cover] : [];
  const soldOut = product.count <= 0;
  const detailParagraphs = product.details
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 md:px-8 md:py-16">
      <nav aria-label="Ruta" className="mb-8 flex flex-wrap items-center gap-1 text-xs text-muted-foreground">
        <Link href="/productos/catalogo" className="hover:text-foreground">
          Catálogo
        </Link>
        {[parent, category].filter(Boolean).map((item) => (
          <span key={item!.id} className="flex items-center gap-1">
            <ChevronRight className="h-3 w-3" />
            <Link href={categoryHref(item!.slug)} className="hover:text-foreground">
              {item!.name}
            </Link>
          </span>
        ))}
      </nav>

      <div className="grid gap-10 md:grid-cols-2 md:gap-14">
        <ProductGallery images={images} alt={product.name} />

        <div className="space-y-6">
          <div className="space-y-2">
            {product.marca && (
              <p className="text-xs uppercase tracking-widest text-muted-foreground">{product.marca}</p>
            )}
            <h1 className="font-heading text-3xl font-light tracking-wide md:text-4xl">{product.name}</h1>
            <ProductPrice price={product.price} compareAtPrice={product.compareAtPrice} size="lg" />
          </div>

          {soldOut ? (
            <p className="text-sm font-medium text-destructive">Agotado por ahora</p>
          ) : (
            <div className="space-y-2">
              {product.count <= LOW_STOCK && (
                <p className="text-sm text-warning">
                  {product.count === 1 ? "¡Queda 1 unidad!" : `¡Quedan ${product.count} unidades!`}
                </p>
              )}
              <AddToCartButton product={product} buyNow />
            </div>
          )}

          {product.description && (
            <div className="space-y-2">
              <h2 className="text-sm font-medium uppercase tracking-widest">Descripción</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                {product.description}
              </p>
            </div>
          )}

          {product.characteristics.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-medium uppercase tracking-widest">Detalles</h2>
              <dl className="divide-y divide-border rounded-sm border border-border text-sm">
                {product.characteristics.map((item, index) => (
                  <div key={index} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-2.5">
                    <dt className="text-muted-foreground">{item.label}</dt>
                    <dd>{item.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {detailParagraphs.length > 0 && (
        <section aria-labelledby="product-details-title" className="mx-auto mt-16 max-w-3xl space-y-4 border-t border-border pt-12">
          <h2 id="product-details-title" className="font-heading text-2xl font-light tracking-wide md:text-3xl">
            Sobre este producto
          </h2>
          {detailParagraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </section>
      )}

      {related.length > 0 && (
        <section aria-label="Productos relacionados" className="mt-20 space-y-8">
          <h2 className="text-center font-heading text-2xl font-light tracking-wide md:text-3xl">
            También te puede gustar
          </h2>
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  );
}
