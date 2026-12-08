import type { NextConfig } from "next";

// Imágenes de productos en Supabase Storage (bucket público).
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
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
