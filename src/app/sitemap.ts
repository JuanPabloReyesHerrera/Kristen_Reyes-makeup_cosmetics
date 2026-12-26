import type { MetadataRoute } from "next";
import { catalogRepository, categoryHref, productHref } from "@/features/catalog";
import { getStorePolicies, publishedLinks } from "@/features/policies";
import { siteUrl } from "@/shared/config/site.config";

// /sitemap.xml: las páginas públicas para Google. Sin panel ni /pedido.
// Se renueva cada hora; si la base falla, salen solo las páginas fijas.
export const revalidate = 3600;

const PAGE_SIZE = 100;
const MAX_PAGES = 50; // tope de seguridad: 5000 productos

async function allProducts() {
  const products: { slug: string; updatedAt: string }[] = [];
  let cursor: string | null = null;
  for (let page = 0; page < MAX_PAGES; page++) {
    const result = await catalogRepository.listProducts({}, { cursor, limit: PAGE_SIZE });
    products.push(...result.items);
    if (!result.nextCursor) break;
    cursor = result.nextCursor;
  }
  return products;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories, policies] = await Promise.all([
    allProducts().catch(() => []),
    catalogRepository.listCategories().catch(() => []),
    getStorePolicies().catch(() => null),
  ]);
  const url = (path: string) => `${siteUrl}${path}`;
  const fixed = ["/", "/productos", "/productos/catalogo", "/productos/novedades", "/productos/mas-vendidos", "/productos/ofertas", "/nosotros", "/contacto"];

  return [
    ...fixed.map((path) => ({ url: url(path), changeFrequency: "daily" as const, priority: path === "/" ? 1 : 0.7 })),
    ...categories.map((c) => ({ url: url(categoryHref(c.slug)), changeFrequency: "weekly" as const, priority: 0.6 })),
    ...products.map((p) => ({
      url: url(productHref(p.slug)),
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...publishedLinks(policies).map((p) => ({ url: url(p.href), changeFrequency: "yearly" as const, priority: 0.2 })),
  ];
}
