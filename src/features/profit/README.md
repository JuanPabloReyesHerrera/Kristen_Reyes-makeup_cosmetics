# profit — costo, margen y ganancia

Reglas puras para el panel de Kristen. **El costo nunca llega a la tienda pública**: solo lo leen
acciones con `requireAdmin()` (productos del panel y resumen de Ventas).

- **Margen** = (precio − costo) / precio, en %. Ej.: cuesta 70 y se vende a 100 → 30 %.
- **Margen mínimo:** 30 % por defecto; Kristen lo cambia en «Datos de la tienda» (`store_settings.min_margin_percent`).
- **Avisos** (`priceWarning`): precio por debajo del costo, o margen menor que el mínimo. **Avisan y dejan guardar**.
- **Ganancia en Ventas:** cada línea de pedido guarda el costo del momento (`order_items.unit_cost`). Las
  líneas viejas sin costo usan el costo actual del producto; si el producto no tiene costo, esa venta
  queda fuera de la ganancia y se cuenta aparte («sin costo»).

Decisiones de Juan Pablo (2026-12-20): pedidos viejos → costo actual (1B); oferta bajo el costo → avisa (2A);
margen mínimo con aviso, 30 % (3B).
