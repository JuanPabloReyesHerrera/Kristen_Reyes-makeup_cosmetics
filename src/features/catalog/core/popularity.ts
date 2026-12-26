/**
 * Puntaje de «Más vendidos»: mezcla lo más vendido con lo más reciente.
 *
 * Es la fórmula de gravedad de Hacker News (puntos ÷ (edad + desfase)^gravedad), con los datos
 * que la tienda ya tiene: las unidades vendidas del producto (`sale_count`, que suman los pedidos
 * confirmados, enviados y entregados) y su fecha de publicación (`created_at`).
 *
 *   puntaje = (ventas + 1) ÷ (días desde que se publicó + 7)
 *
 * - Con gravedad 1 el puntaje es, en la práctica, «ventas por día desde que se publicó»:
 *   un producto viejo tiene que seguir vendiendo para no bajar.
 * - El «+ 1» deja entrar a los productos nuevos aunque aún no tengan ventas.
 * - Los 7 días de gracia evitan que un producto recién publicado salte arriba de todo
 *   (al dividir por casi cero).
 *
 * La misma cuenta está en SQL en `providers/supabase/actions.ts`: si cambias una, cambia la otra.
 */
export const POPULARITY_GRACE_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

export function popularityScore(saleCount: number, createdAt: string, now = Date.now()): number {
  const days = Math.max(0, (now - Date.parse(createdAt)) / DAY_MS);
  return (Math.max(0, saleCount) + 1) / (days + POPULARITY_GRACE_DAYS);
}
