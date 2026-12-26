import Link from "next/link";
import { AboutTeaser, Hero, HeroBackdrop, SectionHeading } from "@/features/landing";
import {
  catalogRepository,
  CategoryTiles,
  ProductCarousel,
  ProductGrid,
  ProductStoryRow,
} from "@/features/catalog";
import { getStoreBrand, getStoreSettings } from "@/features/settings";
import { Button } from "@/shared/ui/button";

// Se regenera como mucho cada minuto; el panel la invalida al guardar.
export const revalidate = 60;

const NEW_PRODUCTS = 8;
/** Productos de cada fila del hero (la fila se repite sola para ser infinita). */
const ROW_PRODUCTS = 12;
const PRODUCTS_ANCHOR = "novedades";

// Cada lectura tiene su respaldo: si la base falla, la portada sale igual (sin esa sección).
const safe = <T,>(promise: Promise<T>, fallback: T) =>
  promise.catch(() => fallback);

export default async function Home() {
  const empty = { items: [], nextCursor: null };
  const [newest, bestSellers, offers, categories, settings, brand] = await Promise.all([
    safe(catalogRepository.listProducts({}, { limit: ROW_PRODUCTS }), empty),
    safe(
      catalogRepository.listProducts({}, { limit: ROW_PRODUCTS, order: "bestSelling" }),
      empty,
    ),
    safe(catalogRepository.listProducts({ onSale: true }, { limit: 10 }), {
      items: [],
      nextCursor: null,
    }),
    safe(catalogRepository.listCategories(), []),
    safe(getStoreSettings(), null),
    getStoreBrand(),
  ]);
  const latest = { items: newest.items.slice(0, NEW_PRODUCTS) };
  const heroImages = settings?.heroImages ?? [];
  const mainCategories = categories.filter((c) => !c.parentId).slice(0, 6);

  return (
    <main className="relative isolate flex w-full flex-1 flex-col">
      <HeroBackdrop
        images={heroImages}
        name={brand.name}
        priority={latest.items.length === 0}
      />

      {/* Lo que va antes y después del hero tapa las fotos con bg-background. */}
      <div className="bg-background">
        {latest.items.length > 0 && (
          <section
            id={PRODUCTS_ANCHOR}
            aria-label="Novedades"
            className="mx-auto flex min-h-section w-full max-w-7xl scroll-mt-navbar flex-col justify-center px-4 py-14 md:px-8 md:py-20"
          >
            <SectionHeading
              eyebrow="Lo último"
              title="Novedades"
              href="/productos/novedades"
            />
            <ProductGrid products={latest.items} aboveFold />
            <div className="mt-12 flex justify-center">
              <Button
                asChild
                size="lg"
                className="w-full tracking-widest uppercase md:w-auto md:px-12"
              >
                <Link href="/productos/catalogo">Ver catálogo completo</Link>
              </Button>
            </div>
          </section>
        )}
      </div>

      <Hero hasBackdrop={heroImages.length > 0} title={settings?.heroTitle || brand.name}>
        {bestSellers.items.length > 0 && (
          <ProductStoryRow
            products={bestSellers.items}
            title="Más vendidos"
            viewAllHref="/productos/mas-vendidos"
          />
        )}
        {newest.items.length > 0 && (
          <ProductStoryRow
            products={newest.items}
            title="Novedades"
            viewAllHref="/productos/novedades"
          />
        )}
      </Hero>

      <div className="flex-1 bg-background">
        {mainCategories.length > 0 && (
          <section
            aria-label="Categorías"
            className="mx-auto flex min-h-section w-full max-w-7xl flex-col justify-center px-4 py-14 md:px-8 md:py-20"
          >
            <SectionHeading
              eyebrow="Explora"
              title="Categorías"
              href="/productos"
              linkLabel="Todas las categorías"
            />
            <CategoryTiles categories={mainCategories} />
          </section>
        )}

        {offers.items.length > 0 && (
          <section
            aria-label="Ofertas"
            className="flex min-h-section flex-col justify-center border-y border-border bg-background"
          >
            <ProductCarousel
              products={offers.items}
              title="Ofertas"
              subtitle="Precios rebajados por tiempo limitado"
              viewAllHref="/productos/ofertas"
              viewAllLabel="Ver todas las ofertas"
            />
          </section>
        )}

        {settings?.aboutText.trim() && (
          <section
            aria-label="Sobre mí"
            className="mx-auto flex min-h-section w-full max-w-7xl flex-col justify-center px-4 py-14 md:px-8 md:py-20"
          >
            <AboutTeaser
              text={settings.aboutText}
              image={settings.aboutImage}
              name={brand.name}
            />
          </section>
        )}
      </div>
    </main>
  );
}
