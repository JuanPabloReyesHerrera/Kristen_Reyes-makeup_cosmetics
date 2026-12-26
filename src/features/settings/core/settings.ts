import type { StoreSettings } from "@/shared/domain/types";
import { DEFAULT_CURRENCY, isCurrencyCode } from "@/shared/lib/money";
import { socialLabel, toSocialUrl } from "@/shared/lib/social";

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
  heroEyebrow: "",
  heroTitle: "",
  heroSubtitle: "",
  heroText: "",
  appointmentWhatsapp: "",
  socialLinks: [],
};

export const MAX_STORE_NAME_LENGTH = 60;

export const MAX_ABOUT_LENGTH = 5000;

export const MAX_HERO_IMAGES = 8;

/** Largo máximo de cada texto de la portada (más largo no cabe bien en el celular). */
export const HERO_TEXT_LIMITS = { heroEyebrow: 40, heroTitle: 40, heroSubtitle: 60, heroText: 300 } as const;
const HERO_TEXT_LABELS = { heroEyebrow: "La etiqueta", heroTitle: "El título", heroSubtitle: "El subtítulo", heroText: "El texto" } as const;

export const MAX_SOCIAL_LINKS = 15;

/** Deja solo los dígitos: «+591 712 34567» → «59171234567». */
export const normalizeWhatsapp = (value: string) => value.replace(/\D/g, "");

/** Revisa las redes sociales; `url` puede ser aún el usuario que se escribió. */
function validateSocialLinks(links: StoreSettings["socialLinks"]): string | null {
  if (links.length > MAX_SOCIAL_LINKS) return `Puedes tener hasta ${MAX_SOCIAL_LINKS} cuentas de redes sociales`;
  const seen = new Set<string>();
  for (const { platform, url } of links) {
    const label = socialLabel(platform);
    if (!url.trim()) return `Escribe la cuenta de ${label} o quítala de la lista`;
    const clean = toSocialUrl(platform, url);
    if (!clean) return `«${url.trim()}» no parece una cuenta de ${label}: escribe el usuario o el enlace del perfil`;
    if (seen.has(clean.toLowerCase())) return `La cuenta de ${label} «${url.trim()}» está repetida`;
    seen.add(clean.toLowerCase());
  }
  return null;
}

/** Deja el enlace limpio y exactamente una principal (la primera, si no hay ninguna marcada). */
function cleanSocialLinks(links: StoreSettings["socialLinks"]): StoreSettings["socialLinks"] {
  const primary = Math.max(0, links.findIndex((link) => link.isPrimary));
  return links.map(({ platform, url }, index) => ({
    platform,
    url: toSocialUrl(platform, url) ?? "",
    isPrimary: index === primary,
  }));
}

/** Valida los datos de la tienda. Devuelve el mensaje de error o null. */
export function validateSettings(input: StoreSettings): string | null {
  const digits = normalizeWhatsapp(input.orderWhatsapp);
  // Vacío se permite: el carrito avisa que los pedidos no están disponibles.
  if (digits && (digits.length < 10 || digits.length > 15))
    return "El WhatsApp debe llevar el indicativo del país (591 para Bolivia) y tener entre 10 y 15 dígitos";
  const appointmentDigits = normalizeWhatsapp(input.appointmentWhatsapp);
  // Vacío se permite: la portada no muestra el formulario de cita.
  if (appointmentDigits && (appointmentDigits.length < 10 || appointmentDigits.length > 15))
    return "El WhatsApp para asesorías debe llevar el indicativo del país (591 para Bolivia) y tener entre 10 y 15 dígitos";
  if (!isCurrencyCode(input.currency)) return "Elige una moneda de la lista";
  if (input.heroImages.length > MAX_HERO_IMAGES)
    return `Puedes tener hasta ${MAX_HERO_IMAGES} fotos de portada`;
  if (input.aboutText.length > MAX_ABOUT_LENGTH)
    return `«Sobre mí» puede tener hasta ${MAX_ABOUT_LENGTH} caracteres`;
  if (input.storeName.trim().length > MAX_STORE_NAME_LENGTH)
    return `El nombre puede tener hasta ${MAX_STORE_NAME_LENGTH} caracteres`;
  for (const [key, max] of Object.entries(HERO_TEXT_LIMITS) as [keyof typeof HERO_TEXT_LIMITS, number][])
    if (input[key].trim().length > max) return `${HERO_TEXT_LABELS[key]} de la portada puede tener hasta ${max} caracteres`;
  return validateSocialLinks(input.socialLinks);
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
  heroEyebrow: input.heroEyebrow.trim().replace(/\s+/g, " "),
  heroTitle: input.heroTitle.trim().replace(/\s+/g, " "),
  heroSubtitle: input.heroSubtitle.trim().replace(/\s+/g, " "),
  heroText: input.heroText.trim(),
  appointmentWhatsapp: normalizeWhatsapp(input.appointmentWhatsapp),
  socialLinks: cleanSocialLinks(input.socialLinks),
});
