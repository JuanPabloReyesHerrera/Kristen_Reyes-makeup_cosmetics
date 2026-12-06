import type { Metadata } from "next";
import { CatalogPage, catalogRepository } from "@/features/catalog";

export const metadata: Metadata = {
  title: "Catálogo",
};

// Se regenera como mucho cada minuto; el panel la invalida al guardar.
export const revalidate = 60;

export default async function CatalogRoute() {
  const categories = await catalogRepository.listCategories();
  return <CatalogPage categories={categories} />;
}
