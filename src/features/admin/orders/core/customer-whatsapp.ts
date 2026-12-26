import { hasCountryCode } from "@/shared/lib/phone";

/**
 * Enlace de WhatsApp para escribirle a la clienta.
 * - Desde el 2026-12-26 el número llega con su código de país («+59171234567»): se usa tal cual.
 * - En pedidos anteriores (sin «+»), si es más corto que el de la tienda se le pone el mismo
 *   código que el número de la tienda (ej. tienda 59171234567 + clienta 71234567).
 */
export function customerWhatsappLink(customerPhone: string, storePhone: string, text: string): string {
  const phone = customerPhone.replace(/\D/g, "");
  const store = storePhone.replace(/\D/g, "");
  const full =
    hasCountryCode(customerPhone) || store.length <= phone.length
      ? phone
      : store.slice(0, store.length - phone.length) + phone;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}
