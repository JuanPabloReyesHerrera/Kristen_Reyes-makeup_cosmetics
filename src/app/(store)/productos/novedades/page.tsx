import type { Metadata } from "next";
import { catalogRepository, ProductGrid } from "@/features/catalog";

export const metadata: Metadata = { title: "Novedades" };
export const revalidate = 60;

const NEWEST = 24;

export default async function NewArrivalsRoute() {
  const { items } = await catalogRepository
    .listProducts({}, { limit: NEWEST })
    .catch(() => ({ items: [] }));
  return (
    <main className="mx-auto w-full max-w-400 px-4 py-16 md:px-8 md:py-24">
      <header className="mb-10 space-y-2 text-center">
        <h1 className="font-heading text-4xl font-light tracking-wide md:text-6xl">Novedades</h1>
        <p className="text-sm font-light uppercase tracking-widest text-muted-foreground">
          Lo último en llegar
        </p>
      </header>
      {items.length ? (
        <ProductGrid products={items} aboveFold />
      ) : (
        <p className="py-16 text-center text-muted-foreground">Pronto habrá novedades.</p>
      )}
    </main>
  );
}
