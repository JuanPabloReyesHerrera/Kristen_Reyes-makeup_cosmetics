# cart
Carrito del cliente y pedido por WhatsApp.
- **Recibe:** `Product` al agregar; número de WhatsApp por configuración.
- **Entrega:** `BuyBotton`, `CartDrawer`, `AddToCartButton`, `useCart` (+ `selectTotal`, `selectCount`), `cartTotal`, `cartCount`, `buildOrderMessage`, `orderLink`, `ORDER_WHATSAPP`.
- **Cómo se prueba:** `pnpm dev -p 3100`: agregar, recargar la página (persiste), revisar el texto del mensaje sin enviarlo.
- **Dependencias:** `zustand` (ya instalado), `@/shared/ui`, `@/shared/domain/types`.
