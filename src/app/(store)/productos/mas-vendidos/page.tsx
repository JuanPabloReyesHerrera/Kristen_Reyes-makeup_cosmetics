import type { Metadata } from "next";
import { catalogRepository, ProductGrid } from "@/features/catalog";

export const metadata: Metadata = { title: "Más vendidos" };
export const revalidate = 60;

const TOP = 24;

export default async function BestSellersRoute() {
  const { items } = await catalogRepository
    .listProducts({}, { limit: TOP, order: "bestSelling" })
    .catch(() => ({ items: [] }));
  return (
    <main className="mx-auto w-full max-w-400 px-4 py-16 md:px-8 md:py-24">
      <header className="mb-10 space-y-2 text-center">
        <h1 className="font-heading text-4xl font-light tracking-wide md:text-6xl">Más vendidos</h1>
        <p className="text-sm font-light uppercase tracking-widest text-muted-foreground">
          Lo que más eligen nuestras clientas
        </p>
      </header>
      {items.length ? (
        <ProductGrid products={items} aboveFold />
      ) : (
        <p className="py-16 text-center text-muted-foreground">Pronto verás aquí los favoritos.</p>
      )}
    </main>
  );
}
