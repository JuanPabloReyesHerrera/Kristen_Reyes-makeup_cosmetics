# Auditoría de la base de datos — 2026-12-06

Hecha por el ORQUESTADOR a pedido de Juan Pablo, leyendo la base de producción (solo lectura) y `src/shared/db/schema.ts`.
En ese momento había: 2 productos, 3 categorías, 2 características, 0 pedidos, 0 clientes, 1 fila de ajustes.

## Conclusión corta
El **diseño de las tablas es bueno** para una tienda de este tamaño y no hace falta reprogramarlo:
- tablas normalizadas, con UUID y FKs;
- índices donde se filtra;
- precio guardado en cada línea de pedido;
- `enum` de estados y RLS activado.

El problema real es **cómo se gestionan los cambios**: la base y `schema.ts` no coinciden del todo. Eso hace peligroso `drizzle-kit push` y obliga a escribir SQL a mano.

## Lo que se corrigió hoy (`drizzle/manual/2026-12-06_pedidos.sql`, autorizado)
| Problema | Riesgo | Arreglo |
|---|---|---|
| `product_characteristics.product_id` sin FK | Características huérfanas | FK con `ON DELETE CASCADE` |
| Precios `numeric` sin precisión (en `schema.ts` eran `numeric(10,2)`) | Deriva; decimales sin límite | `numeric(10,2)` en `price`, `compare_at_price`, `total` y `unit_price` |
| Sin reglas `CHECK` | Precios o stock negativos | `price ≥ 0`, `count ≥ 0`, `sale_count ≥ 0`, `quantity > 0`, `total ≥ 0`, `unit_price ≥ 0` |
| `orders.customer_id` obligatorio (atado a `auth.users`) | No se podían registrar pedidos sin cuenta | `customer_id` opcional; nuevos `customer_name`, `customer_phone` y `number` (identity desde 1001, único) |
| `order_items` sin nombre del producto | Si se renombra un producto, el pedido viejo cambia | `product_name` |
| Dos líneas del mismo producto en un pedido | El trigger contaba mal | `UNIQUE (order_id, product_id)`; el trigger además agrupa |
| Trigger `sync_sale_count` incompleto | Solo sumaba ventas al pasar a `confirmed`. Pasar de pendiente a enviado, o cancelar desde enviado, quedaba mal. No tocaba el stock | Un pedido «cuenta» si está confirmado, enviado o entregado: al entrar suma ventas y descuenta stock; al salir lo deshace. Sin stock, el cambio de estado falla |
| Las migraciones no tenían triggers | Una base nueva no movería ventas ni stock | `drizzle/migrations/0005_triggers_stock.sql` |
| Faltaba la descripción detallada | — | `products.details` |

**Probado:** primero en una transacción revertida, con estas secuencias:
- crear, confirmar, enviar y cancelar un pedido: el stock pasó de 5 a 3 y volvió a 5; vendidos de 0 a 2 y volvió a 0;
- confirmar sin stock: rechazado por `products_count_check`;
- numeración: 1001 y luego 1002.

Después se aplicó y se verificó, y se leyó con Drizzle desde el esquema de la app.

## Lo que queda (no se tocó: requiere decisión)
1. **Deriva entre `schema.ts` y la base.**
   - La base tiene 10 políticas RLS que `schema.ts` no declara (su comentario dice «RLS sin políticas»).
   - Varias FK tienen nombres distintos (`products_category_id_fk` frente a `products_category_id_categories_id_fk`).
   - Por eso **`drizzle-kit push` borraría políticas y renombraría FKs**. Por ahora: SQL que solo añade, en `drizzle/manual/`.
2. **Políticas de un diseño anterior con cuentas de clientas.**
   - `customers_*` y `customers_*_orders` / `_order_items` usan `auth.uid()`.
   - Hoy no se usan: los pedidos son sin cuenta y el registro está cerrado.
   - Son inofensivas, pero confunden.
   - La tabla `customers` está vacía y sin uso.
3. **Lectura pública por la API REST:**
   - `public_read_active_products`, `public_read_categories` y `public_read_product_characteristics` dejan leer esas tablas con la clave pública.
   - Son datos que la tienda ya muestra, pero incluyen `count` y `sale_count`.
   - La app no usa la API REST (entra por Drizzle), así que se podrían quitar.
4. **Permisos amplios** de `anon` y `authenticated` sobre todas las tablas (lo que trae Supabase por defecto). Hoy solo los frena RLS, que está activado en todas.
5. **Crear un pedido es público y no tiene límite de frecuencia.**
   - Alguien podría llenar el panel de pedidos falsos.
   - Hoy hay validación y un máximo de 50 líneas y 99 unidades por línea.
   - Opciones:
     - un campo trampa (honeypot), gratis;
     - límite por IP (Upstash o Vercel KV, con costo bajo o gratis);
     - Cloudflare Turnstile (captcha invisible, gratis).
6. **Los pedidos pendientes no reservan stock.** Dos clientas pueden pedir la última unidad. El panel avisa al confirmar si no alcanza, y la base no deja confirmar.
7. Detalles menores:
   - `categories` no tiene `updated_at`;
   - las fotos quitadas no se borran de Storage (decidido así);
   - `orders.shipping_address` es texto libre (2026-12-07: departamento, ciudad y barrio van aparte, migración `0008`).

## ¿Programarla de otra forma? Opciones
| Opción | Qué es | A favor | En contra |
|---|---|---|---|
| **A. Seguir igual** | Drizzle como ORM; cambios como SQL que solo añade en `drizzle/manual/` | Cero trabajo extra; probado | La deriva sigue; hay que acordarse de escribir el SQL también en `drizzle/migrations/` para una base nueva |
| **B. Drizzle como fuente de verdad** | Declarar políticas (`pgPolicy`) y triggers en Drizzle; una vez, alinear la base con las migraciones (borrar las políticas sin uso, renombrar FKs) y marcar las migraciones como aplicadas; desde ahí, `pnpm db:generate` + `pnpm db:migrate` | Un solo lugar para el esquema; `db:migrate` seguro | Una sesión de trabajo; toca políticas en producción (requiere autorización); hoy la base está casi vacía y es el momento más barato |
| **C. Supabase CLI como fuente de verdad** | Migraciones en `supabase/migrations/` (SQL) y Drizzle solo para consultas (`drizzle-kit pull` para el esquema) | Herramientas de Supabase (ramas, base local con Docker) | Dos herramientas; hay que instalar el CLI (en el repo, no global) y Docker para la base local |

Lo que se gana con B o C es poder volver a usar comandos automáticos sin miedo a borrar algo. Con A se puede seguir sin problema mientras los cambios sean pocos.

## Decisión (2026-12-06)
Juan Pablo eligió la **opción B**, ya aplicada (`drizzle/manual/2026-12-06_baseline-drizzle.sql`):
- 5 FK renombradas;
- 2 índices recreados;
- quitadas las 10 políticas viejas (puntos 2 y 3);
- registro de migraciones 0000–0005.

Se verificó con un diff de estructura contra las migraciones aplicadas en PGlite: 0 diferencias.

Contra pedidos falsos (punto 5) se eligió la mejor opción sin servicios externos (ver `src/features/orders/README.md`). El punto 6 (los pendientes no reservan stock) queda aceptado así.
