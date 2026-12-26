# cart
Carrito del cliente y confirmación del pedido.
- **Recibe:** `Product` al agregar; número de WhatsApp de `OrderPhoneProvider` (el layout de la tienda lo lee de `@/features/settings`).
- **Entrega:** `BuyBotton` (con el aviso «Agregado al carrito»), `CartDrawer`, `AddToCartButton` (con `buyNow` en la ficha: «Comprar ahora» → `/pedido`), `useCart` (+ `selectTotal`, `selectCount`), `cartTotal`, `cartCount`, `buildOrderMessage`, `orderLink`, `CheckoutPage` (ruta `/pedido`), `OrderPhoneProvider`.
- **Flujo:** carrito → «Continuar con el pedido» → `/pedido` (nombre, teléfono, departamento, ciudad, barrio o zona, dirección, nota + resumen) → `createOrder` de `@/features/orders` registra el pedido *Pendiente* con número → se vacía el carrito y se abre WhatsApp con el mensaje.
- **Cómo se prueba:** `pnpm dev -p 3100`: agregar, recargar (persiste en localStorage), ir a `/pedido` y hacer un pedido (con `simulated`, primero poner el WhatsApp en `/admin/settings`).
- **Dependencias:** `zustand`, `@/features/orders`, `@/features/recommendations` (sugerencias del carrito), `@/shared/ui`, `@/shared/domain/types`.
