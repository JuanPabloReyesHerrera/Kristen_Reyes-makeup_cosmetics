# orders

Pedidos sin cuenta. La tienda los crea en `/pedido` y Kristen los gestiona en `/admin/orders`.

- `createOrder(input)` (público): valida los datos, toma precios y nombres **de la base** (nunca del navegador), revisa stock y activo, y guarda el pedido como `pending` con número (#1001…).
- `listOrders(filters)`, `updateOrderStatus(id, status)` y `getSalesSummary(range)` exigen admin.
- **Resumen de ventas** (`core/sales-summary.ts`, función pura `summarizeSales`): vendido, pedidos, unidades, ticket promedio, pendientes, cancelados y top 10 de productos por ingresos. Cuentan confirmados, enviados y entregados, por fecha del pedido; el rango `[from, to)` lo calcula el panel con la hora local.
- Al pasar a confirmado, enviado o entregado, el trigger `sync_sale_count` descuenta stock y suma vendidos; al cancelar o volver a pendiente, lo devuelve. Si no hay stock, el cambio falla con un mensaje claro.
- **Entrega en Bolivia:** departamento de la lista `BOLIVIA_DEPARTMENTS` (obligatorio), ciudad (obligatoria; `citiesOf` solo sugiere) y barrio o zona (opcional). `shippingLines(order)` arma el texto; los pedidos anteriores solo tienen la dirección.
- Transiciones permitidas: `NEXT_STATUSES` en `core/order-status.ts`.
- Proveedor `simulated`: en memoria del servidor; no toca stock.
- **Contra pedidos falsos** (`core/order-guard.ts`):
  - campo trampa oculto;
  - al menos 2 s desde que se abre el formulario;
  - máximo 5 pedidos por hora desde la misma conexión (`orders.client_hash` = hash de la IP con `ORDER_HASH_SALT`; nunca se guarda la IP);
  - máximo 3 pedidos pendientes por teléfono en 24 h.
