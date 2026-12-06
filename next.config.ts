import type { NextConfig } from "next";

// Imágenes de productos en Supabase Storage (bucket público).
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
  ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
  : null;

const nextConfig: NextConfig = {
  // Permite un segundo `next dev` en paralelo (p. ej. pruebas de Claude) sin
  // chocar con el tuyo: NEXT_DIST_DIR=.cache/next-test. Por defecto, .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  allowedDevOrigins: ["192.168.1.48"],
  images: {
    remotePatterns: supabaseHost
      ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
};

export default nextConfig;
