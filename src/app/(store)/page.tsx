import { BackGroundImage, Hero } from "@/features/landing";
import { catalogRepository, ProductCarousel } from "@/features/catalog";
import { DEFAULT_HERO_IMAGES, getStoreSettings } from "@/features/settings";
import { siteConfig } from "@/shared/config/site.config";

// Se regenera como mucho cada minuto; el panel la invalida al guardar.
export const revalidate = 60;

/** Los más nuevos para el carrusel. Si la base falla, la portada sale sin carrusel. */
async function latestProducts() {
  try {
    const { items } = await catalogRepository.listProducts({}, { limit: 10 });
    return items;
  } catch {
    return [];
  }
}

/** Fotos de portada elegidas en el panel; si no hay, las de siempre. */
async function heroImages() {
  try {
    const { heroImages } = await getStoreSettings();
    return heroImages.length ? heroImages : DEFAULT_HERO_IMAGES;
  } catch {
    return DEFAULT_HERO_IMAGES;
  }
}

export default async function Home() {
  const [products, backgrounds] = await Promise.all([latestProducts(), heroImages()]);
  return (
    <main className="flex flex-1 w-full flex-col">
      <section className="flex flex-col w-full h-fit overflow-hidden">
        <BackGroundImage
          imageSrcs={backgrounds}
          alt={siteConfig.name}
          className="h-dvh"
        />
        <Hero />
        {products.length > 0 && <ProductCarousel products={products} />}
      </section>
    </main>
  );
}
