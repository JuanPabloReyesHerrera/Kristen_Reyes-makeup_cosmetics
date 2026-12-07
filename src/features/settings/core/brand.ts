import type { StoreBrand, StoreSettings } from "@/shared/domain/types";
import { siteConfig } from "@/shared/config/site.config";

/** Marca de siempre (archivos de public/), para lo que Kristen deje vacío. */
export const DEFAULT_BRAND: StoreBrand = {
  name: siteConfig.name,
  logoLight: siteConfig.logo.root.src,
  logoDark: siteConfig.logo.dark.src,
  favicon: "/favicon.ico",
};

/** Completa la marca con los valores de siempre. Sin ajustes (base caída), la de siempre. */
export function resolveBrand(settings: Pick<StoreSettings, "storeName" | "logoLight" | "logoDark" | "favicon"> | null): StoreBrand {
  if (!settings) return DEFAULT_BRAND;
  return {
    name: settings.storeName || DEFAULT_BRAND.name,
    logoLight: settings.logoLight || DEFAULT_BRAND.logoLight,
    // Si solo hay logo claro, se usa también en modo oscuro antes que el de siempre.
    logoDark: settings.logoDark || settings.logoLight || DEFAULT_BRAND.logoDark,
    favicon: settings.favicon || DEFAULT_BRAND.favicon,
  };
}
