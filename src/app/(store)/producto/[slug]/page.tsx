import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { catalogRepository, ProductDetail } from "@/features/catalog";

export const revalidate = 60;

// Sin páginas generadas de antemano: cada una se genera en la primera visita
// y se guarda en caché (se renueva cada minuto o al guardar en el panel).
export function generateStaticParams() {
  return [];
}

// Una sola consulta por petición aunque la usen metadata y página.
const getProduct = cache((slug: string) => catalogRepository.getProductBySlug(slug));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Producto no encontrado" };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
    openGraph: product.cover ? { images: [product.cover] } : undefined,
  };
}

export default async function ProductRoute({ params }: { params: Promise<{ slug: string }> }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const [categories, related] = await Promise.all([
    catalogRepository.listCategories(),
    catalogRepository.listRelated(product, 4),
  ]);
  return <ProductDetail product={product} categories={categories} related={related} />;
}
