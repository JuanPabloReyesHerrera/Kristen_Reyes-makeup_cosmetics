# CART

## 1. Resumen para el proyecto
- Carrito del cliente y pedido por WhatsApp. Sin pagos en la plataforma y sin tabla de carrito.
- **Estado actual (2026-12-07, commit `10033fe`):** carrito → `/pedido` (`CheckoutPage`: datos de entrega + resumen) → pedido *Pendiente* con número vía `@/features/orders` (con protección anti-spam) → WhatsApp con el mensaje. Número de pedidos desde `OrderPhoneProvider`. Ver `README.md`. Lo que sigue en esta sección es histórico (Tanda 1).
- **Estado (2026-12-05, Tanda 1):** store `useCart` (Zustand + `persist`, clave `"cart"`), `CartDrawer` (Sheet), `AddToCartButton` con selector de cantidad, mensaje y enlace de WhatsApp como funciones puras. `BuyBotton` abre el drawer y muestra el contador. Compila y pasa lint; el render solo se ha probado en tipos (falta probar en el Mac).
- **Cambió:** el botón venía de `features/store/components/ui/buy-botton.tsx`.

## 2. Contrato
`index.ts` exporta:
- `BuyBotton()` — botón de la navbar (mismo nombre de siempre). Abre el drawer y muestra el número de unidades (solo después de montar).
- `CartDrawer({ trigger })` — `Sheet` lateral con los items, total, «Continuar con el pedido» (→ `/pedido`) y «Vaciar carrito». `trigger` se usa con `asChild`.
- `AddToCartButton({ product: Product, buyNow? })` — selector de cantidad + «Agregar» (al tocar: «✓ Agregado» 1,5 s y aviso «Agregado al carrito»). Con `buyNow` (ficha del producto): «Agregar al carrito» + «Comprar ahora», que deja el producto en el carrito con la cantidad elegida (sin sumar si ya estaba con esa cantidad o más) y lleva a `/pedido`. Deshabilitado si `!product.isActive`.
- `BuyBotton` también pinta el aviso `CartToast` (abajo en celular, arriba a la derecha en computadora; 4,5 s; «Ver carrito» abre el panel y «Finalizar pedido» lleva a `/pedido`). El aviso sale de `useCartNotice` (store sin persistir). `CartDrawer` acepta `open`/`onOpenChange` opcionales.
- `useCart` — store Zustand: `items: CartItem[]`, `add(product, qty = 1)` (suma si ya existe), `remove(productId)`, `setQuantity(productId, qty)` (qty < 1 quita el item), `clear()`. Persistido en localStorage con la clave `"cart"` (versión 1, solo `items`).
- `selectTotal`, `selectCount` — selectores para `useCart(...)`. El total no se guarda.
- `cartTotal(items)`, `cartCount(items)` — funciones puras.
- `buildOrderMessage(order: Order, currency?) → string` — texto del pedido ya registrado: saludo con nombre y número, líneas, total, entrega y nota.
- `orderLink(phone, message) → string` — `https://wa.me/<solo dígitos>?text=<encodeURIComponent(message)>`.
- `CheckoutPage` — página `/pedido`. `OrderPhoneProvider({ phone })` — número de pedidos (viene de `store_settings`); sin número no se puede pedir.

## 3. Independencia
Solo en el cliente. Tipos `CartItem` y `Cart` de `@/shared/domain/types`. El número de WhatsApp entra como configuración (regla 2b), nunca escrito a mano.

## 4. Lo que necesita de otros chats y decisiones respondidas
- Decidido: carrito en Zustand + localStorage, pedido por WhatsApp a Kristen.
- ~~P2: el número se lee de `NEXT_PUBLIC_ORDER_WHATSAPP`~~ → desde 2026-12-06 lo edita Kristen en Datos de la tienda.

## 5. Estado y pendientes
- Probado en chrome-headless-shell (simulado): carrito, `/pedido`, errores, registro y protección contra pedidos falsos. Juan Pablo probó los pedidos en producción (2026-12-07).
- Sin decidir: refrescar el precio guardado en el carrito si cambia (el pedido siempre usa el precio de la base).

## 6. Instrucciones del orquestador (pendientes)
### Tanda 1 (2026-12-05) — sin esperas
- [x] Store `useCart` (Zustand + `persist`), sin datos del servidor.
- [x] `buildOrderMessage` como función pura y `orderLink` (`https://wa.me/<número>?text=...`).
- [x] `CartDrawer` (shadcn `Sheet`) y `AddToCartButton` con selector de cantidad. `BuyBotton` abre el drawer; si quieres, renombra el archivo a `cart-button.tsx` manteniendo la exportación en `index.ts`.
- [x] Nada se envía de verdad: el botón «Pedir por WhatsApp» solo abre el enlace cuando Juan Pablo lo pruebe a mano.
- [x] `pnpm check` sin errores en tu carpeta. Escribe el Informe.

## 7. Informe para el orquestador
**2026-12-05 — Tanda 1 (CART, subagente)**

**Qué hice**
- `core/config.ts` (`ORDER_WHATSAPP`), `core/cart-math.ts` (`cartTotal`, `cartCount`), `core/order-message.ts` (`buildOrderMessage`, `orderLink`).
- `store/use-cart.ts`: Zustand 5 + `persist`, clave `"cart"`, versión 1, `partialize` solo `items`. Selectores `selectTotal` y `selectCount`.
- `hooks/use-hydrated.ts`: `useSyncExternalStore` (false en servidor/hidratación, true después) para no desajustar la hidratación de `persist`. Sin `setState` en efectos (la regla `react-hooks/set-state-in-effect` está activa).
- Componentes: `quantity-selector.tsx` y `cart-line-item.tsx` y `cart-button-view.tsx` (presentacionales), `cart-drawer.tsx`, `add-to-cart-button.tsx`, `buy-botton.tsx` (conectados, `"use client"`). Solo tokens de Tailwind (`bg-background`, `text-primary`, `text-muted-foreground`, `border-border`, `text-destructive`...).
- `index.ts`: `BuyBotton` se mantiene con el mismo nombre y la misma ruta; se añadió el resto de la API (ver Contrato).
- «Pedir por WhatsApp» es un `<a href={orderLink(...)} target="_blank" rel="noopener noreferrer">`; nada se envía. Si el número no está configurado, el botón queda deshabilitado con un aviso en rojo.

**Cómo lo probé (VM)**
- `tsc --noEmit`: 0 errores en `src/features/cart/` (31 errores en total, todos en `admin/` y `catalog/`, de otros chats).
- `eslint src/features/cart`: 0 errores, 0 avisos (`<img>` en `cart-line-item.tsx` con `eslint-disable-next-line @next/next/no-img-element`, igual que la tarjeta del catálogo usa `<img>`).
- Funciones puras ejecutadas con Node (transpiladas con TypeScript) sobre 2 productos de ejemplo: total y contador correctos; `orderLink("+57 300-123 4567", …)` → `https://wa.me/573001234567?text=…` con el texto codificado.

**Qué no probé:** render del drawer y del contador, persistencia al recargar, ausencia de aviso de hidratación, apertura real del enlace en WhatsApp. Todo eso solo en el Mac (`pnpm dev -p 3100`).

**Avisos**
- **Para CATALOG:** usar `AddToCartButton` de `@/features/cart` en la tarjeta de producto (`src/features/catalog/components/ui/product-card.tsx`) y en la futura página `/productos/catalogo` y en el detalle del producto: `<AddToCartButton product={product} />` (acepta `ProductFull`, porque extiende `Product`).
- **Para CATALOG / ORQUESTADOR:** `formatPrice` usa `es-BO` y moneda `BOB` (sale «Bs 45»), pero la decisión es formato `es-CO`. El mensaje de WhatsApp y el drawer heredan ese formato. No lo toqué.
- **Para LANDING (navigation):** `BuyBotton` mantiene la clase `hidden md:flex` que ya tenía, así que en el `SheetFooter` del menú móvil no se ve por debajo de `md`. Si se quiere el carrito en móvil, hay que decidir dónde va (no cambié el comportamiento).
- El carrito guarda una copia del `Product` en localStorage: si cambia el precio en la base, el carrito mostrará el precio viejo hasta que se vuelva a agregar. Más adelante se puede refrescar contra el catálogo.
- Archivos temporales de la prueba en `.cache/tmp/` (fuera de Git).

**Preguntas para Juan Pablo (producto)**
1. Textos del mensaje y del drawer («Hola, quiero hacer este pedido:», «Tu carrito», «Pedir por WhatsApp»): ¿así o con otro tono?
2. ¿Pedimos nombre y notas en el drawer antes de abrir WhatsApp? (la función ya los soporta).
3. ¿La cantidad se limita al stock (`count`)?

## 8. Registro de cambios
| Fecha | Cambio | Archivos | Cómo se probó |
|---|---|---|---|
| 2026-12-05 | ORQUESTADOR: creado el módulo; movido `buy-botton.tsx`; `index.ts` | `cart/**` | `tsc --noEmit` sin errores |
| 2026-12-05 | CART: store `useCart` (Zustand + persist, clave `cart`), `cartTotal`/`cartCount`, `ORDER_WHATSAPP` | `store/use-cart.ts`, `core/cart-math.ts`, `core/config.ts` | `tsc` + `eslint` sin errores en `cart/`; funciones con Node |
| 2026-12-05 | CART: `buildOrderMessage` y `orderLink` (funciones puras) | `core/order-message.ts` | Node con datos de ejemplo |
| 2026-12-05 | CART: `CartDrawer`, `AddToCartButton`, `QuantitySelector`, `CartLineItem`, `CartButtonView`, `useHydrated`; `BuyBotton` abre el drawer con contador | `components/*`, `hooks/use-hydrated.ts`, `index.ts` | `tsc` + `eslint`; render no probado (solo Mac) |
| 2026-12-06 | ORQUESTADOR: el número de pedidos ya no viene de `NEXT_PUBLIC_ORDER_WHATSAPP`: `OrderPhoneProvider`/`useOrderPhone` (contexto) lo recibe del layout de la tienda, que lo lee de `@/features/settings`. Eliminado `core/config.ts`; `index.ts` exporta `OrderPhoneProvider` en vez de `ORDER_WHATSAPP` | `components/order-phone-provider.tsx`, `cart-drawer.tsx`, `index.ts` | chrome-headless-shell: carrito sin número muestra aviso; con número, enlace `wa.me` |
| 2026-12-06 | ORQUESTADOR: el carrito lleva a `/pedido` (`CheckoutPage`): datos de entrega, registro del pedido con número y WhatsApp con el mensaje; `buildOrderMessage(order, currency)` usa el pedido registrado | `components/checkout/**`, `components/cart-drawer.tsx`, `core/order-message.ts` | chrome-headless-shell (simulado) |
| 2026-12-06 | ORQUESTADOR: campo trampa y tiempo de llenado en `/pedido` (`createOrder(input, guard)`) | `components/checkout/**` | chrome-headless-shell (simulado) |
| 2026-12-07 | ORQUESTADOR: «Agregar» baja de línea si no cabe en la tarjeta; recuadro gris si el producto no tiene foto | `components/add-to-cart-button.tsx`, `cart-line-item.tsx` | chrome-headless-shell (botón); el recuadro sin probar |
| 2026-12-07 | ORQUESTADOR: carrito visible en móvil y panel más ancho (88 %); departamento, ciudad y barrio en `/pedido`, la confirmación y el mensaje | `components/cart-button-view.tsx`, `cart-drawer.tsx`, `checkout/**`, `core/order-message.ts` | chrome-headless-shell (simulado, 390 y 320 px) |
| 2026-12-07 | ORQUESTADOR: «Productos que te pueden interesar» en el carrito (usa `@/features/recommendations`; consulta al abrir el panel y cuando cambian los productos) | `components/cart-recommendations.tsx`, `recommendation-card.tsx`, `cart-drawer.tsx`, `hooks/use-recommendations.ts` | chrome-headless-shell (simulado y base real en solo lectura) |
| 2026-12-26 | ORQUESTADOR: selector de país con bandera junto al teléfono en `/pedido` (Bolivia por defecto); el pedido se envía con el número completo (`+591…`) | `components/checkout/checkout-form.tsx`, `checkout-page.tsx` | Chromium simulado a 320 px: Argentina → `+541112345678` |
| 2026-12-26 | ORQUESTADOR: aviso «Agregado al carrito» (`CartToast` + `useCartNotice`), «✓ Agregado» en el botón, contador del carrito que salta; «Comprar ahora» en la ficha (`AddToCartButton buyNow`); `CartDrawer` controlable | `components/cart-toast.tsx`, `store/use-cart-notice.ts`, `add-to-cart-button.tsx`, `buy-botton.tsx`, `cart-button-view.tsx`, `cart-drawer.tsx` | `pnpm check`, `next build`, Chromium simulado (escritorio e iPhone 13) |
