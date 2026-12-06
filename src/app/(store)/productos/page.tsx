import type { Metadata } from "next";
import { catalogRepository, CategoriesOverview } from "@/features/catalog";

export const metadata: Metadata = { title: "Productos" };
export const revalidate = 60;

export default async function ProductsRoute() {
  const categories = await catalogRepository.listCategories().catch(() => []);
  return <CategoriesOverview categories={categories} />;
}
