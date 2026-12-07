import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { CatalogPage, catalogRepository, SubcategoryLinks } from "@/features/catalog";

export const revalidate = 60;

// Sin páginas generadas de antemano: cada una se genera en la primera visita
// y se guarda en caché (se renueva cada minuto o al guardar en el panel).
export function generateStaticParams() {
  return [];
}

const getCategory = cache((slug: string) => catalogRepository.getCategoryBySlug(slug));

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  return category
    ? { title: category.name, description: category.description ?? undefined }
    : { title: "Categoría no encontrada" };
}

export default async function CategoryRoute({ params }: { params: Promise<{ slug: string }> }) {
  const category = await getCategory((await params).slug);
  if (!category) notFound();
  const categories = await catalogRepository.listCategories();
  const parent = category.parentId ? categories.find((c) => c.id === category.parentId) : null;
  return (
    <CatalogPage
      key={category.id}
      categories={categories}
      title={category.name}
      subtitle={parent ? parent.name : category.description ?? "Categoría"}
      fixedCategoryId={category.id}
      emptyText="Aún no hay productos en esta categoría."
      image={category.cover}
    >
      <SubcategoryLinks category={category} categories={categories} />
    </CatalogPage>
  );
}
