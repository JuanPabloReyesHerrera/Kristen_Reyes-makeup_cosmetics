import {
  AboutTeaser,
  ConsultationSection,
  Hero,
  HeroBackdrop,
  SectionHeading,
} from "@/features/landing";
import {
  catalogRepository,
  CategoryTiles,
  ProductCarousel,
  ProductStoryRow,
} from "@/features/catalog";
import { getStoreBrand, getStoreSettings } from "@/features/settings";

// Se regenera como mucho cada minuto; el panel la invalida al guardar.
export const revalidate = 60;

/** Productos de cada fila del hero (la fila se repite sola para ser infinita). */
const ROW_PRODUCTS = 12;
/** Ancla de «Ver productos» en el hero: la sección de las filas (arriba del hero). */
const PRODUCTS_ANCHOR = "productos";

// Cada lectura tiene su respaldo: si la base falla, la portada sale igual (sin esa sección).
const safe = <T,>(promise: Promise<T>, fallback: T) =>
  promise.catch(() => fallback);

export default async function Home() {
  const empty = { items: [], nextCursor: null };
  const [newest, bestSellers, offers, categories, settings, brand] = await Promise.all([
    safe(catalogRepository.listProducts({}, { limit: ROW_PRODUCTS }), empty),
    safe(
      catalogRepository.listProducts({}, { limit: ROW_PRODUCTS, order: "popular" }),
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
  const heroImages = settings?.heroImages ?? [];
  const mainCategories = categories.filter((c) => !c.parentId).slice(0, 6);

  return (
    <main className="relative isolate flex w-full flex-1 flex-col">
      {/* Fotos del hero, quietas detrás de toda la portada: las filas de arriba y las secciones
          de abajo las tapan con bg-background; el hero es la ventana. */}
      <HeroBackdrop
        images={heroImages}
        name={brand.name}
        priority={!bestSellers.items.length && !newest.items.length}
      />

      <section
        id={PRODUCTS_ANCHOR}
        aria-label="Más vendidos y novedades"
        className="flex min-h-section scroll-mt-navbar flex-col justify-center gap-12 bg-background py-10 md:gap-16 md:py-14"
      >
        {bestSellers.items.length > 0 && (
          <div>
            <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
              <SectionHeading
                eyebrow="Favoritos"
                title="Más vendidos"
                href="/productos/mas-vendidos"
              />
            </div>
            <ProductStoryRow products={bestSellers.items} label="Más vendidos" eager />
          </div>
        )}
        {newest.items.length > 0 && (
          <div>
            <div className="mx-auto w-full max-w-7xl px-4 md:px-8">
              <SectionHeading eyebrow="Lo último" title="Novedades" href="/productos/novedades" />
            </div>
            <ProductStoryRow
              products={newest.items}
              label="Novedades"
              eager={bestSellers.items.length === 0}
            />
          </div>
        )}
      </section>

      <Hero
        productsAnchor={PRODUCTS_ANCHOR}
        hasBackdrop={heroImages.length > 0}
        eyebrow={settings?.heroEyebrow ?? ""}
        title={settings?.heroTitle || brand.name}
        subtitle={settings?.heroSubtitle ?? ""}
        text={settings?.heroText ?? ""}
      />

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

        {settings?.appointmentWhatsapp && (
          <ConsultationSection phone={settings.appointmentWhatsapp} />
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
