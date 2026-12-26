/**
 * Teléfonos internacionales (formato E.164: «+» + código de país + número, hasta 15 dígitos).
 * La clienta elige el país y escribe su número; se guarda completo, p. ej. «+59171234567».
 */

export interface PhoneCountry {
  /** Código ISO del país (también la clave del selector). */
  iso: string;
  name: string;
  /** Código de llamada, solo dígitos. */
  dial: string;
  flag: string;
}

export const DEFAULT_PHONE_COUNTRY = "BO";

/** Bolivia primero; después vecinos y los países desde donde más suele escribir una clienta. */
export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso: "BO", name: "Bolivia", dial: "591", flag: "🇧🇴" },
  { iso: "AR", name: "Argentina", dial: "54", flag: "🇦🇷" },
  { iso: "BR", name: "Brasil", dial: "55", flag: "🇧🇷" },
  { iso: "CL", name: "Chile", dial: "56", flag: "🇨🇱" },
  { iso: "PE", name: "Perú", dial: "51", flag: "🇵🇪" },
  { iso: "PY", name: "Paraguay", dial: "595", flag: "🇵🇾" },
  { iso: "CO", name: "Colombia", dial: "57", flag: "🇨🇴" },
  { iso: "EC", name: "Ecuador", dial: "593", flag: "🇪🇨" },
  { iso: "UY", name: "Uruguay", dial: "598", flag: "🇺🇾" },
  { iso: "VE", name: "Venezuela", dial: "58", flag: "🇻🇪" },
  { iso: "MX", name: "México", dial: "52", flag: "🇲🇽" },
  { iso: "US", name: "Estados Unidos / Canadá", dial: "1", flag: "🇺🇸" },
  { iso: "ES", name: "España", dial: "34", flag: "🇪🇸" },
  { iso: "IT", name: "Italia", dial: "39", flag: "🇮🇹" },
  { iso: "DE", name: "Alemania", dial: "49", flag: "🇩🇪" },
  { iso: "FR", name: "Francia", dial: "33", flag: "🇫🇷" },
  { iso: "GB", name: "Reino Unido", dial: "44", flag: "🇬🇧" },
];

export const phoneCountry = (iso: string) =>
  PHONE_COUNTRIES.find((c) => c.iso === iso) ?? PHONE_COUNTRIES[0];

/**
 * Número completo a partir del país elegido y lo que escribió la clienta. Si ya lo escribió
 * con «+» (p. ej. «+54 9 11…»), vale ese y no el país elegido. Quita los ceros iniciales, que
 * en varios países se marcan solo dentro del país.
 */
export function internationalPhone(countryIso: string, local: string): string {
  const trimmed = local.trim();
  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "";
  if (trimmed.startsWith("+")) return `+${digits}`;
  return `+${phoneCountry(countryIso).dial}${digits.replace(/^0+/, "")}`;
}

/** true si el número trae su código de país (pedidos desde el 2026-12-26). */
export const hasCountryCode = (phone: string) => phone.trim().startsWith("+");
