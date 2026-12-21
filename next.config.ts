import type { NextConfig } from "next";

// Imágenes de productos en Supabase Storage (bucket público).
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

// Cabeceras de seguridad para todas las páginas (HTTPS obligatorio ya lo pone Vercel).
const securityHeaders = [
  // Nadie puede mostrar la tienda ni el panel dentro de otra página (engaños con clics).
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Solo HTTPS durante 2 años, aunque alguien escriba http:// (Vercel ya redirige; esto lo fija en el navegador).
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  // Una ventana abierta desde otra página no puede manipular la tienda ni el panel.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // Permite un segundo `next dev` en paralelo (p. ej. pruebas de Claude) sin
  // chocar con el tuyo: NEXT_DIST_DIR=.cache/next-test. Por defecto, .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  allowedDevOrigins: ["192.168.1.76"],
  images: {
    // Cada foto subida tiene un nombre único y nunca cambia: la versión reducida se guarda
    // 31 días (por defecto, 4 horas), para no volver a prepararla.
    minimumCacheTTL: 60 * 60 * 24 * 31,
    remotePatterns: supabaseHost
      ? [
          {
            protocol: "https",
            hostname: supabaseHost,
            pathname: "/storage/v1/object/public/**",
          },
        ]
      : [],
  },
};

export default nextConfig;
