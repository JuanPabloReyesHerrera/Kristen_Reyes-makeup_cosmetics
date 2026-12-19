type logoMode = {
  className: string;
};
export type SiteConfig = {
  name: string;
  description: string;
  logo: { root: logoMode; dark: logoMode };
  url: string;
  href: "/";
};

export const siteConfig: SiteConfig = {
  name: "Kristen Reyes",
  description: "Descripción corta de Kristen Reyes y su marca.",
  logo: {
    root: {
      className: "object-contain dark:hidden",
    },
    dark: {
      className: "hidden object-contain dark:block",
    },
  },
  url: "https://www.kristenreyes.com",
  href: "/",
};

/**
 * Dirección pública de la tienda, para enlaces absolutos (sitemap, robots, imagen al compartir).
 * NEXT_PUBLIC_SITE_URL si se define (el dominio propio, cuando exista); si no, el dominio de
 * producción que Vercel pone solo; en local, el servidor de desarrollo.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3100")
).replace(/\/+$/, "");
