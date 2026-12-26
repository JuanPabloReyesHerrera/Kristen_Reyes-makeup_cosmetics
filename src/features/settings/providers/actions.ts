"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/shared/db/client";
import { storeSettings } from "@/shared/db/schema";
import { dataProvider } from "@/shared/config/data-provider";
import { requireAdmin } from "@/shared/supabase/require-admin";
import type { StoreSettings } from "@/shared/domain/types";
import { isCurrencyCode, DEFAULT_CURRENCY } from "@/shared/lib/money";
import { cleanSettings, EMPTY_SETTINGS, validateSettings } from "../core/settings";
import { BRAND_IMAGE_EXTENSIONS } from "../core/brand-image-rules";
import { PRODUCT_IMAGES_BUCKET } from "@/shared/supabase/storage";

const BRAND_FIELDS = { logoLight: "logo claro", logoDark: "logo oscuro", favicon: "ícono de la pestaña" } as const;

/** ¿La imagen nueva de la marca viene de nuestra carpeta brand/ y en un formato permitido? */
function isAllowedBrandUrl(url: string): boolean {
  if (dataProvider === "simulated") return /^data:image\/(png|webp);base64,/.test(url);
  const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
  const base = `${supabaseUrl}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/brand/`;
  const extension = url.split(".").pop()?.toLowerCase() ?? "";
  return url.startsWith(base) && BRAND_IMAGE_EXTENSIONS.includes(extension);
}

/**
 * Revisa solo las imágenes de marca que cambiaron: las ya guardadas antes de
 * estas reglas (p. ej. un JPG) no impiden guardar otros datos.
 */
function checkBrandImages(next: StoreSettings, current: StoreSettings): string | null {
  for (const [key, label] of Object.entries(BRAND_FIELDS) as [keyof typeof BRAND_FIELDS, string][]) {
    const url = next[key];
    if (url && url !== current[key] && !isAllowedBrandUrl(url))
      return `El ${label} debe ser una imagen PNG o WebP subida desde este formulario`;
  }
  return null;
}

// Datos de la tienda. Los dos proveedores viven en el servidor:
// simulated = en memoria del proceso (se pierde al reiniciar `pnpm dev`),
// supabase = tabla store_settings (fila 'main').
// La lectura es pública (el carrito necesita el número); guardar exige admin.

let simulated: StoreSettings = { ...EMPTY_SETTINGS };

const SETTINGS_ID = "main";

export async function getStoreSettingsAction(): Promise<StoreSettings> {
  if (dataProvider === "simulated") return { ...simulated, heroImages: [...simulated.heroImages] };
  const [row] = await db.select().from(storeSettings).where(eq(storeSettings.id, SETTINGS_ID));
  if (!row) return { ...EMPTY_SETTINGS };
  return {
    orderWhatsapp: row.orderWhatsapp,
    currency: isCurrencyCode(row.currency) ? row.currency : DEFAULT_CURRENCY,
    heroImages: row.heroImages ?? [],
    aboutText: row.aboutText,
    aboutImage: row.aboutImage,
    storeName: row.storeName,
    logoLight: row.logoLight,
    logoDark: row.logoDark,
    favicon: row.favicon,
    heroEyebrow: row.heroEyebrow,
    heroTitle: row.heroTitle,
    heroSubtitle: row.heroSubtitle,
    heroText: row.heroText,
    appointmentWhatsapp: row.appointmentWhatsapp,
    socialLinks: row.socialLinks,
  };
}

export async function saveStoreSettingsAction(input: StoreSettings): Promise<StoreSettings> {
  await requireAdmin();
  const error = validateSettings(input);
  if (error) throw new Error(error);
  const clean = cleanSettings(input);
  const brandError = checkBrandImages(clean, await getStoreSettingsAction());
  if (brandError) throw new Error(brandError);

  if (dataProvider === "simulated") {
    simulated = clean;
  } else {
    await db
      .insert(storeSettings)
      .values({ id: SETTINGS_ID, ...clean })
      .onConflictDoUpdate({ target: storeSettings.id, set: clean });
  }
  // El número se muestra en el carrito de todas las páginas de la tienda.
  revalidatePath("/", "layout");
  return clean;
}
