import type { MetadataRoute } from "next";
import { siteUrl } from "@/shared/config/site.config";

// /robots.txt: la tienda se indexa; el panel y la confirmación del pedido no.
// Solo el dominio de producción se indexa: las vistas previas de Vercel quedan fuera.
export default function robots(): MetadataRoute.Robots {
  const isProduction = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
  if (!isProduction) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/pedido"] },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
