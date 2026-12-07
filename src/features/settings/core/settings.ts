import type { StoreSettings } from "@/shared/domain/types";
import { DEFAULT_CURRENCY, isCurrencyCode } from "@/shared/lib/money";

export const EMPTY_SETTINGS: StoreSettings = {
  orderWhatsapp: "",
  currency: DEFAULT_CURRENCY,
  heroImages: [],
  aboutText: "",
  aboutImage: "",
  storeName: "",
  logoLight: "",
  logoDark: "",
  favicon: "",
};

export const MAX_STORE_NAME_LENGTH = 60;

export const MAX_ABOUT_LENGTH = 5000;

/** Fotos de portada que se usan si Kristen no ha subido ninguna. */
export const DEFAULT_HERO_IMAGES = ["/assets/hero.jpeg", "/assets/hero-2.jpeg", "/assets/hero-3.jpeg"];

export const MAX_HERO_IMAGES = 8;

/** Deja solo los dígitos: «+591 712 34567» → «59171234567». */
export const normalizeWhatsapp = (value: string) => value.replace(/\D/g, "");

/** Valida los datos de la tienda. Devuelve el mensaje de error o null. */
export function validateSettings(input: StoreSettings): string | null {
  const digits = normalizeWhatsapp(input.orderWhatsapp);
  // Vacío se permite: el carrito avisa que los pedidos no están disponibles.
  if (digits && (digits.length < 10 || digits.length > 15))
    return "El WhatsApp debe llevar el indicativo del país (591 para Bolivia) y tener entre 10 y 15 dígitos";
  if (!isCurrencyCode(input.currency)) return "Elige una moneda de la lista";
  if (input.heroImages.length > MAX_HERO_IMAGES)
    return `Puedes tener hasta ${MAX_HERO_IMAGES} fotos de portada`;
  if (input.aboutText.length > MAX_ABOUT_LENGTH)
    return `«Sobre mí» puede tener hasta ${MAX_ABOUT_LENGTH} caracteres`;
  if (input.storeName.trim().length > MAX_STORE_NAME_LENGTH)
    return `El nombre puede tener hasta ${MAX_STORE_NAME_LENGTH} caracteres`;
  return null;
}

/** Limpia la entrada antes de guardarla. */
export const cleanSettings = (input: StoreSettings): StoreSettings => ({
  orderWhatsapp: normalizeWhatsapp(input.orderWhatsapp),
  currency: input.currency,
  heroImages: input.heroImages.filter(Boolean),
  aboutText: input.aboutText.trim(),
  aboutImage: input.aboutImage.trim(),
  storeName: input.storeName.trim().replace(/\s+/g, " "),
  logoLight: input.logoLight.trim(),
  logoDark: input.logoDark.trim(),
  favicon: input.favicon.trim(),
});
