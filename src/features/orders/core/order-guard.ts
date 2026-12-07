// Protección contra pedidos falsos (sin servicios externos):
// 1. Campo trampa: invisible para personas; los bots lo llenan.
// 2. Tiempo mínimo: nadie llena nombre, teléfono y dirección en menos de 2 s.
// 3. Límites guardados en la base: pedidos seguidos desde la misma conexión
//    (hash de la IP, nunca la IP) y pedidos pendientes con el mismo teléfono.

export const ORDER_GUARD = {
  minFillMs: 2000,
  perClientPerHour: 5,
  pendingPerPhonePerDay: 3,
} as const;

/** Lo que manda el formulario además de los datos del pedido. */
export interface OrderGuardInput {
  /** Campo trampa: debe llegar vacío. */
  website: string;
  /** Milisegundos desde que se abrió el formulario. */
  elapsedMs: number;
}

export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

/** Revisión rápida del formulario. Devuelve el mensaje de error o null. */
export function checkFormGuard(guard: OrderGuardInput): string | null {
  if (guard.website.trim()) return "No se pudo registrar el pedido.";
  if (!Number.isFinite(guard.elapsedMs) || guard.elapsedMs < ORDER_GUARD.minFillMs)
    return "Revisa tus datos y vuelve a intentarlo.";
  return null;
}

/** Revisión de frecuencia con los conteos ya hechos. Devuelve el mensaje de error o null. */
export function checkRateLimits(recentFromClient: number, pendingWithPhone: number): string | null {
  if (recentFromClient >= ORDER_GUARD.perClientPerHour)
    return "Hiciste varios pedidos seguidos. Espera un rato o escríbenos directamente por WhatsApp.";
  if (pendingWithPhone >= ORDER_GUARD.pendingPerPhonePerDay)
    return `Ya tienes ${ORDER_GUARD.pendingPerPhonePerDay} pedidos pendientes con este teléfono. Te escribiremos por WhatsApp para confirmarlos.`;
  return null;
}
