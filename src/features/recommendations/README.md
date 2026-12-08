# recommendations
«Productos que te pueden interesar»: qué sugerir según lo que hay en el carrito.
- **Recibe:** los ids del carrito y cuántos productos devolver.
- **Entrega:** `getRecommendations(productIds, limit)` (pública, en el servidor) → `{ product, href }[]`, y `rankProducts` (función pura con la lógica).
- **Nunca sugiere:** lo que ya está en el carrito, agotados, inactivos ni productos de categorías ocultas.
- **Cómo ordena** (`WEIGHTS` en `core/rank-products.ts`):

| Señal | Puntos |
|---|---|
| Comprado en el mismo pedido que algo del carrito (confirmados, enviados y entregados) | hasta 6: `n / (n + 2)` |
| Misma categoría principal, otra subcategoría (complementa) | 2 |
| Misma subcategoría (alternativa) | 1 |
| Más vendido (escala logarítmica) | hasta 2 |
| Misma marca | 0,5 |
| En oferta | 0,25 |

- Empate: el más nuevo. Variedad: 2 por categoría antes de repetir. Carrito vacío: lo más vendido, con una ventaja pequeña para las ofertas.
- **Límite:** compara los 500 productos más vendidos.
- **Dependencias:** `@/features/catalog` y `@/features/orders` (solo en el servidor). La usa `cart`.
