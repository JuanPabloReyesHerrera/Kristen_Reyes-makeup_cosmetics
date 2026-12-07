/**
 * Enlace de WhatsApp para escribirle a la clienta. Si su número es más corto que
 * el de la tienda (lo escribió sin código de país), se le pone el mismo código
 * que el número de la tienda (ej. tienda 59171234567 + clienta 71234567).
 */
export function customerWhatsappLink(customerPhone: string, storePhone: string, text: string): string {
  const phone = customerPhone.replace(/\D/g, "");
  const store = storePhone.replace(/\D/g, "");
  const full = store.length > phone.length ? store.slice(0, store.length - phone.length) + phone : phone;
  return `https://wa.me/${full}?text=${encodeURIComponent(text)}`;
}
