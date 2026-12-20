import type { StorePolicies } from "@/shared/domain/types";

export const EMPTY_POLICIES: StorePolicies = {
  ownerName: "",
  taxId: "",
  address: "",
  paymentText: "",
  paymentQr: "",
  shippingText: "",
  privacyText: "",
  termsText: "",
  returnsText: "",
};

/** Políticas para mostrar, con la fecha del último cambio (ISO; null = nunca se guardaron). */
export type PublishedPolicies = StorePolicies & { updatedAt: string | null };

/** Solo los campos editables (sin id ni fecha). */
export const pickPolicies = (source: StorePolicies): StorePolicies => {
  const picked = { ...EMPTY_POLICIES };
  for (const key of Object.keys(EMPTY_POLICIES) as (keyof StorePolicies)[]) picked[key] = source[key];
  return picked;
};

export const POLICY_LIMITS = { short: 160, text: 20000 } as const;

/** Las tres páginas públicas. Sin texto, la página no existe y no sale en el pie. */
export const POLICY_PAGES = [
  { key: "privacyText", href: "/privacidad", title: "Política de privacidad" },
  { key: "termsText", href: "/terminos", title: "Términos y condiciones" },
  { key: "returnsText", href: "/devoluciones", title: "Cambios y devoluciones" },
] as const;

export type PolicyPageKey = (typeof POLICY_PAGES)[number]["key"];

export interface PolicyLink {
  href: string;
  title: string;
}

/**
 * /envios: el texto de «Envíos» como página propia (como la política de envíos de Shopify).
 * Va aparte de POLICY_PAGES porque su campo ya tiene sección en el formulario y sale también en términos.
 */
export const SHIPPING_PAGE = { key: "shippingText", href: "/envios", title: "Envíos" } as const;

/** Enlaces de las páginas con texto, para el pie, el sitemap y la casilla del pedido. */
export const publishedLinks = (policies: StorePolicies | null): PolicyLink[] =>
  [...POLICY_PAGES, SHIPPING_PAGE]
    .filter((page) => policies?.[page.key].trim())
    .map(({ href, title }) => ({ href, title }));

/** Marca de las plantillas: lo que Kristen debe decidir antes de publicar. */
export const PLACEHOLDER = /\[COMPLETAR[^\]]*\]/;

const TEXT_LABELS: Record<Exclude<keyof StorePolicies, "ownerName" | "taxId" | "address" | "paymentQr">, string> = {
  paymentText: "Formas de pago",
  shippingText: "Envíos",
  privacyText: "Política de privacidad",
  termsText: "Términos y condiciones",
  returnsText: "Cambios y devoluciones",
};

/** Valida antes de guardar. Devuelve el mensaje de error o null. */
export function validatePolicies(input: StorePolicies): string | null {
  for (const [key, label] of [["ownerName", "El nombre"], ["taxId", "El NIT"], ["address", "El domicilio"]] as const)
    if (input[key].trim().length > POLICY_LIMITS.short) return `${label} puede tener hasta ${POLICY_LIMITS.short} caracteres`;
  for (const [key, label] of Object.entries(TEXT_LABELS) as [keyof typeof TEXT_LABELS, string][]) {
    if (input[key].length > POLICY_LIMITS.text) return `«${label}» puede tener hasta ${POLICY_LIMITS.text} caracteres`;
    const pending = input[key].match(PLACEHOLDER);
    if (pending) return `En «${label}» falta completar: ${pending[0]}`;
  }
  // Para pedir datos personales hay que decir quién los trata y dónde (D.S. 1793, art. 56).
  if (input.privacyText.trim() && (!input.ownerName.trim() || !input.address.trim()))
    return "Para publicar la política de privacidad escribe el nombre del responsable y el domicilio";
  return null;
}

const tidy = (text: string) => text.replace(/\r\n/g, "\n").trim();

/** Limpia la entrada antes de guardarla. */
export const cleanPolicies = (input: StorePolicies): StorePolicies => ({
  ownerName: input.ownerName.trim().replace(/\s+/g, " "),
  taxId: input.taxId.trim(),
  address: input.address.trim().replace(/\s+/g, " "),
  paymentText: tidy(input.paymentText),
  paymentQr: input.paymentQr.trim(),
  shippingText: tidy(input.shippingText),
  privacyText: tidy(input.privacyText),
  termsText: tidy(input.termsText),
  returnsText: tidy(input.returnsText),
});
