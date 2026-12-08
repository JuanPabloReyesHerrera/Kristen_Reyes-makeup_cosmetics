import type { StoreBrand, StoreSettings } from "@/shared/domain/types";
import { siteConfig } from "@/shared/config/site.config";

/** Marca sin datos en la base: solo el nombre. Las imágenes salen siempre de la base. */
export const DEFAULT_BRAND: StoreBrand = {
  name: siteConfig.name,
  logoLight: "",
  logoDark: "",
  favicon: "",
};

/** Marca para mostrar. Sin logo, el menú escribe el nombre; sin ajustes (base caída), DEFAULT_BRAND. */
export function resolveBrand(settings: Pick<StoreSettings, "storeName" | "logoLight" | "logoDark" | "favicon"> | null): StoreBrand {
  if (!settings) return DEFAULT_BRAND;
  return {
    name: settings.storeName || DEFAULT_BRAND.name,
    logoLight: settings.logoLight,
    // Si solo hay logo claro, se usa también en modo oscuro.
    logoDark: settings.logoDark || settings.logoLight,
    favicon: settings.favicon,
  };
}
