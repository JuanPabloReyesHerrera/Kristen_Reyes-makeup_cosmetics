import type { Metadata } from "next";
import { CatalogPage, catalogRepository } from "@/features/catalog";

export const metadata: Metadata = { title: "Ofertas" };
export const revalidate = 60;

export default async function OffersRoute() {
  const categories = await catalogRepository.listCategories().catch(() => []);
  return (
    <CatalogPage
      categories={categories}
      title="Ofertas"
      subtitle="Precios rebajados por tiempo limitado"
      onSale
      emptyText="No hay ofertas en este momento. ¡Vuelve pronto!"
    />
  );
}
