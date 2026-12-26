import type { CreateOrderInput } from "@/shared/domain/types";
import { BOLIVIA_DEPARTMENTS } from "./bolivia";

export const ORDER_LIMITS = {
  maxLines: 50,
  maxQuantity: 99,
  name: 80,
  address: 300,
  city: 80,
  neighborhood: 80,
  notes: 500,
} as const;

/** Deja solo los dígitos de un teléfono. */
export const phoneDigits = (phone: string) => phone.replace(/\D/g, "");

/** Teléfono como se guarda: «+» y los dígitos con su código de país (p. ej. «+59171234567»). */
export const normalizePhone = (phone: string) => `+${phoneDigits(phone)}`;

export type OrderFieldErrors = Partial<
  Record<
    | "customerName"
    | "customerPhone"
    | "shippingDepartment"
    | "shippingCity"
    | "shippingNeighborhood"
    | "shippingAddress"
    | "notes"
    | "items"
    | "acceptsPolicies",
    string
  >
>;

/** Reglas del pedido (cliente y servidor). Devuelve los errores por campo; {} = válido. */
export function validateOrderInput(input: CreateOrderInput): OrderFieldErrors {
  const errors: OrderFieldErrors = {};
  const name = input.customerName.trim();
  const phone = phoneDigits(input.customerPhone);
  const city = input.shippingCity.trim();
  const address = input.shippingAddress.trim();

  if (name.length < 2) errors.customerName = "Escribe tu nombre";
  else if (name.length > ORDER_LIMITS.name) errors.customerName = "El nombre es demasiado largo";

  // Llega con su código de país (lo pone el selector de /pedido): «+» y de 8 a 15 dígitos (E.164).
  if (!input.customerPhone.trim().startsWith("+") || phone.length < 8 || phone.length > 15)
    errors.customerPhone = "Escribe un número de WhatsApp válido";

  if (!BOLIVIA_DEPARTMENTS.includes(input.shippingDepartment)) errors.shippingDepartment = "Elige el departamento";

  if (city.length < 2) errors.shippingCity = "Escribe la ciudad";
  else if (city.length > ORDER_LIMITS.city) errors.shippingCity = "El nombre de la ciudad es demasiado largo";

  if ((input.shippingNeighborhood ?? "").trim().length > ORDER_LIMITS.neighborhood)
    errors.shippingNeighborhood = "El barrio o zona es demasiado largo";

  if (address.length < 5) errors.shippingAddress = "Escribe la dirección de entrega";
  else if (address.length > ORDER_LIMITS.address) errors.shippingAddress = "La dirección es demasiado larga";

  if ((input.notes ?? "").trim().length > ORDER_LIMITS.notes) errors.notes = "La nota es demasiado larga";

  // Consentimiento expreso para tratar los datos (D.S. 1793, art. 56).
  if (input.acceptsPolicies !== true) errors.acceptsPolicies = "Para hacer el pedido acepta el uso de tus datos";

  const items = input.items;
  if (!items.length) errors.items = "El carrito está vacío";
  else if (items.length > ORDER_LIMITS.maxLines) errors.items = "Demasiados productos en un pedido";
  else if (
    items.some(
      (i) => !i.productId || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > ORDER_LIMITS.maxQuantity,
    )
  )
    errors.items = "Hay una cantidad no válida en el carrito";

  return errors;
}

/** Junta líneas repetidas del mismo producto (la base no admite dos líneas iguales). */
export function mergeItems(items: CreateOrderInput["items"]): CreateOrderInput["items"] {
  const byId = new Map<string, number>();
  for (const { productId, quantity } of items) byId.set(productId, (byId.get(productId) ?? 0) + quantity);
  return [...byId].map(([productId, quantity]) => ({ productId, quantity }));
}
