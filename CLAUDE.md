# Kristen Makeup & Cosmetics — ORQUESTADOR

Tienda online de la marca personal de **Kristen Reyes** (maquilladora y vendedora de productos de belleza): landing, catálogo, carrito con pedido por WhatsApp (sin pagos en la plataforma) y panel de administración para Kristen.

Esta sesión (abierta en la raíz) es el chat **ORQUESTADOR**. Se abre con `claude -n ORQUESTADOR` la primera vez y `claude --resume ORQUESTADOR` después.

## Quién trabaja aquí y cómo
- Juan Pablo, desarrollador. Responde y documenta **en español**.
- Da opciones con la información en bruto, no una sola recomendación. Di con honestidad qué se probó y qué no.
- Ediciones quirúrgicas: cambia solo lo afectado, nunca reescribas archivos enteros sin que se pida.
- Implementación más simple primero. Componentes pequeños, presentacionales primero y lógica después.
- Pregunta antes de construir algo grande.

## Chats principales

| Chat | Carpeta (se abre desde aquí) | Doc | Estado |
|---|---|---|---|
| ORQUESTADOR | `./` | `CLAUDE.md`, `docs/` | Pedidos, marca, portada y base alineada con Drizzle; también mantiene `orders/`, `recommendations/` y `settings/` · 2026-12-07 |
| LANDING | `src/features/landing/` (+ `src/features/navigation/`) | `LANDING.md` | Portada a pantalla completa con fotos quietas, footer, nosotros, contacto, marca desde el panel · 2026-12-07 |
| CATALOG | `src/features/catalog/` | `CATALOG.md` | Producto, categorías, novedades, ofertas; `simulated` y `supabase` · 2026-12-07 |
| CART | `src/features/cart/` | `CART.md` | Carrito → `/pedido` → pedido con número → WhatsApp · 2026-12-07 |
| ADMIN | `src/features/admin/` | `ADMIN.md` | Resumen, pedidos, ventas, productos, categorías con foto, datos de la tienda (marca) · 2026-12-07 |
| AUDITORIA | `auditoria/` | `AUDITORIA.md` (privado, fuera de Git) | Creado 2026-12-15: superficie de ataque y 8 hallazgos conocidos por comprobar; espera que Juan Pablo instale `claude-security` · 2026-12-15 |
| DATA | `src/shared/` | `DATA.md` | Drizzle fuente de verdad; producción en `0010`, 0 diferencias; RLS sin políticas; pendiente `max_pipeline: 0` · 2026-12-15 |

## Estado actual y siguiente paso
**Dónde estamos (2026-12-07, noche):** portada rehecha con Juan Pablo y probada por Juan Pablo en su iPhone («Funciona»). `eddedb6` trae la mayor parte; la corrección final de Safari y estos documentos van en el commit siguiente, que hace Juan Pablo. No lleva migración. La tienda está en Vercel (`https://kristen-reyes-makeup-cosmetics.vercel.app`). Producción: migraciones `0000`–`0010` (la `0010` aplicada el 2026-12-15), 0 diferencias con `drizzle/migrations`, RLS activado en las 7 tablas sin políticas.
- **Redes sociales desde el panel (2026-12-08, sin commit):** «Datos de la tienda» → «Redes sociales»: Instagram, Facebook, TikTok, YouTube y X, con varias cuentas por red y una sola principal para contacto (botón en `/contacto`, primera en el pie). Ya no están en `site.config.ts`.
  - **Migración `0009_redes_sociales` aplicada** (2026-12-08, autorizado): añade `store_settings.social_links` con el Instagram que estaba fijo. Después: 10 migraciones y 0 diferencias.
  - **Probado:** reglas de enlaces, migración en PGlite, chrome-headless-shell (simulado, escritorio y 320 px) y `next build`. **Sin probar:** guardar contra la base real.
- **Seguridad (2026-12-08, sin commit):** Next 16.2.6 → **16.4.6** (fallos críticos publicados) y cabeceras de seguridad en `next.config.ts`. Probado en una copia en `.cache/upgrade`: `tsc`, `eslint`, `next build`, carrito y panel en chrome-headless-shell, rutas con la base real (lectura). **Juan Pablo debe correr `pnpm install`** (su `node_modules` sigue en 16.2.6) y desplegar. También falta que desactive los registros públicos en Supabase (siguen activos; hoy solo existe el usuario admin).
- **Políticas (2026-12-09, sin commit):** feature nueva `src/features/policies/` (README). Entrada «Políticas» en el panel (`/admin/policies`): responsable (nombre, NIT, domicilio), formas de pago (texto + QR, carpeta `payments/`), envíos y textos de privacidad, términos y devoluciones con «Usar texto sugerido». Páginas `/privacidad`, `/terminos` (con responsable, pago y envíos) y `/devoluciones`: sin texto dan 404 y no salen en el pie. No se publica un texto con `[COMPLETAR …]`; la privacidad exige nombre y domicilio. **Casilla obligatoria** en `/pedido` (`acceptsPolicies`, la revisa también el servidor). Base legal en `docs/POLITICAS.md`.
- **Textos de la portada (2026-12-09, sin commit):** etiqueta, título, subtítulo y texto del hero en «Datos de la tienda» → «Portada» (`store_settings.hero_*`). Vacío = no se muestra; sin título, el nombre de la tienda.
  - **Migración `0010_politicas_y_portada` aplicada** (2026-12-15, autorizado por Juan Pablo, `pnpm db:migrate`): tabla `store_policies` (vacía) + 4 columnas `hero_*` en `store_settings` con los textos que estaban fijos en `hero.tsx`. Después: 11 migraciones y 0 diferencias; WhatsApp y redes intactos.
  - **Probado:** `pnpm check`, `next build` simulado, chrome-headless-shell (simulado): panel, páginas, pie, casilla (rechaza sin marcar), pedido #1001, portada en escritorio y 390 px. **Sin probar:** `next build` contra la base real (ver abajo) y subir el QR a Supabase.
- **Cierre de la tienda (2026-12-19, rama `claude/wizardly-lamport-bf2arg`, Juan Pablo pidió «termina la página»):**
  - **Conexiones colgadas, arreglo aplicado:** `max_pipeline: 0` en `src/shared/db/client.ts` (ver el punto siguiente). **Sin probar contra la base real** (en la nube no hay `.env.local`).
  - **SEO:** `src/app/sitemap.ts` (fijas, categorías, productos con `updatedAt`, políticas publicadas; sin panel ni `/pedido`), `src/app/robots.ts` (bloquea `/admin` y `/pedido`; en vistas previas de Vercel bloquea todo), `metadataBase` y imagen al compartir (primera foto de portada; el producto usa la suya). Dirección: `siteUrl` en `shared/config/site.config.ts` = `NEXT_PUBLIC_SITE_URL` (opcional, para el dominio propio) → `VERCEL_PROJECT_PRODUCTION_URL` → `http://localhost:3100`.
  - **404 en español:** `NotFoundView` (`navigation`), en `app/not-found.tsx` (sin menú) y `app/(store)/not-found.tsx` (con menú y pie).
  - **Probado:** `pnpm check`, `next build` + `next start` simulado: `/robots.txt`, `/sitemap.xml` (17 direcciones), `og:*` en la portada, 404 en `/no-existe` y `/producto/no-existe`; capturas en Chromium a 390 y 1280 px. **Sin probar:** base real, imagen al compartir con fotos reales (el simulado no tiene).
- **Costo, ganancia, envíos y seguridad (2026-12-20/21, misma rama, pedido de Juan Pablo):**
  - **⚠️ Migración `0011_costo_y_ganancia` sin aplicar:** la aplica Juan Pablo en el Mac (`pnpm db:migrate`) **antes** de desplegar; el código nuevo lee sus columnas. Solo añade `products.cost_price`, `order_items.unit_cost` (aceptan vacío) y `store_settings.min_margin_percent` (30). Probada en PGlite (0000–0011).
  - **Costo y ganancia** (feature nueva `src/features/profit/`, ver su README): costo en el formulario de producto, columna «Margen» y avisos (debajo del costo / margen bajo; avisan y dejan guardar); margen mínimo en «Datos de la tienda» (30 %); en Ventas: ganancia, margen, costo de lo vendido y unidades sin costo. Decisiones: líneas viejas usan el costo actual (1B), oferta bajo el costo avisa (2A), margen mínimo con aviso (3B, 30 %).
  - **El costo no llega a la tienda:** `AdminProduct` (= `ProductFull` + `costPrice`) solo en el panel; `toProduct` no lo copia; el pedido que vuelve a la clienta no lleva `unit_cost`; el margen mínimo se lee con `requireAdmin` (no por `getStoreSettings`, que es pública).
  - **Legal:** `/envios` (texto de «Envíos»; sin texto, 404 y fuera del pie) e «Información legal» (responsable, NIT, domicilio, reclamos) en `/contacto`.
  - **Seguridad:** `shadcn` a `devDependencies`, mismo mensaje en cualquier fallo de login, filtros del catálogo normalizados, cabeceras HSTS y COOP. El 2026-12-26: CSP `script-src 'self' 'unsafe-inline'` y HSTS solo en producción (probado con `next build` + `next start` y `next dev` simulados: cabeceras, carrito y sin errores de consola). Informe privado en `auditoria/informes/2026-12-20_revision-orquestador.md` (fuera de Git; copiarlo al Mac).
  - **Probado** (simulado, `next dev` + Chromium): margen y avisos en Productos, margen mínimo (rechaza 120), pedido → confirmar → Ventas (Bs 129, costo 77,40, ganancia 51,60, 40 %), respuesta del pedido sin costo, `/envios`, `/contacto`, pie, pestaña de WhatsApp con COOP; `pnpm check`, `next build`. **Sin probar:** nada contra la base real.
- **Hero con dos filas infinitas (2026-12-26, rama `claude/hero-historias`, sin unir a main):** la portada empieza con 2 filas: «Más vendidos» → `/productos/mas-vendidos` (página nueva, en el sitemap) y «Novedades» (más nuevos primero) → `/productos/novedades`; 12 productos por fila. Segunda vuelta (pedido de Juan Pablo): las filas tienen su propio fondo y las tarjetas de siempre (`ProductCard`, con «Agregar»), como la antigua sección de Novedades; ya no flotan sobre las fotos.
  - `ProductStoryRow` (`catalog`): desplazamiento horizontal nativo (dedo con inercia, trackpad, rueda, teclado; ratón arrastrando; flechas en escritorio). **Sin avance automático.** Infinita **solo hacia adelante** (añade copias de la lista al acercarse al final, tope 40); hacia atrás termina en el inicio.
  - **«Más vendidos» = orden `popular`** (`catalog/core/popularity.ts` y la misma cuenta en SQL): fórmula de gravedad de Hacker News con gravedad 1: `(ventas + 1) ÷ (días desde que se publicó + 7)`, con `sale_count` y `created_at`. Mezcla lo más vendido con lo nuevo; un producto viejo tiene que seguir vendiendo para no bajar. **Sin migración.**
  - **Tercera vuelta (Juan Pablo):** vuelve el hero de antes, igual que en `707deed` (fotos de fondo, etiqueta, título, subtítulo y texto del panel, «Ver productos» y «Catálogo completo»), y las filas van justo después, con su propio fondo. «Ver productos» baja a las filas (`#productos`). La cuadrícula de Novedades que había encima del hero no vuelve (opción A).
  - **Orden de la portada (sexta vuelta, Juan Pablo, rama `claude/portada-asesoria`):** Más vendidos y Novedades → hero (fotos, presentación y tarjeta de asesoría) → Categorías → Ofertas → «Sobre mí». En el hero: en computadora presentación a la izquierda y tarjeta a la derecha; en celular una encima de la otra, centradas (séptima vuelta, Juan Pablo). `HeroBackdrop` sigue detrás de toda la portada; las filas lo tapan con su fondo y el hero es la ventana. «Ver productos» sube a las filas con desplazamiento suave (`landing/components/smooth-anchor.tsx`; salta directo si el sistema pide menos movimiento).
  - **Asesoría de maquillaje (sexta y séptima vuelta, reemplaza el formulario de cita):** tarjeta dentro del hero (`landing/components/consultation-card.tsx`, lógica en `landing/core/consultation.ts`). Sin fecha y todo opcional: ocasión (Evento social, Novia, Graduación, Clase de automaquillaje) y nombre. El botón «Consultar por WhatsApp» es un enlace `wa.me` al número de asesorías con el mensaje «Hola, soy …. Me gustaría consultar por …. ¿Me pasas precios y disponibilidad?» (sin nombre: «Hola.»; sin ocasión: «una asesoría de maquillaje»). No guarda nada. Sin número, la tarjeta no aparece y la presentación queda sola. El número se ve en el enlace.
  - **Número de asesorías:** «Datos de la tienda» → «Portada» → «WhatsApp para asesorías de maquillaje» (columna `store_settings.appointment_whatsapp`, mismas reglas que el de pedidos, vacío permitido). Sin migración nueva: es la misma columna de la `0012`.
  - **⚠️ Migración `0012_cita_maquillaje` sin aplicar:** solo añade `store_settings.appointment_whatsapp text default '' not null`. La aplica Juan Pablo (`pnpm db:migrate`) **antes** de desplegar esta rama: el código lee la columna y sin ella falla la lectura de los datos de la tienda. Probada en un Postgres local (0000–0012).
  - **Probado:** `pnpm check`, `next build`, la consulta SQL contra un Postgres local (mismo orden que la función), Chromium simulado en escritorio e iPhone 13 (sin avance, no pasa del inicio hacia atrás, crece hacia adelante, dedo y ratón mueven sin abrir producto, toque abre el producto, sin errores). **Sin probar:** fotos reales, iPhone real, base real.
- **«Comprar ahora» y aviso al agregar (2026-12-26, rama `claude/comprar-ahora`, sin unir a main; sin migración):**
  - **Ficha del producto:** cantidad + «Agregar al carrito» (contorno) en una fila y «Comprar ahora» (botón principal, ancho completo) debajo; en celular igual, ocupando todo el ancho. «Comprar ahora» deja el producto en el carrito con la cantidad elegida (no suma si ya estaba con esa cantidad o más) y lleva a `/pedido`; el resto del carrito se mantiene.
  - **Tarjetas** (filas de la portada, catálogo, ofertas, relacionados): solo «Agregar», por espacio (en las filas del celular miden ~172 px).
  - **Aviso al agregar:** el botón cambia a «✓ Agregado» 1,5 s, el número del carrito «salta» y aparece una tarjeta «Agregado al carrito» con foto, nombre y cantidad, «Ver carrito» (abre el panel) y «Finalizar pedido» (`/pedido`); abajo en celular y arriba a la derecha (bajo el carrito) en computadora; se cierra sola a los 4,5 s o con la ✕; el lector de pantalla la anuncia. `cart/components/cart-toast.tsx` + `store/use-cart-notice.ts`, sin librerías nuevas.
  - **Probado:** `pnpm check`, `next build`, Chromium simulado (escritorio e iPhone 13). **Sin probar:** iPhone real, base real.
- **🔴 Producción rota el 2026-12-26 y arreglo en la rama `claude/arreglo-transacciones` (sin unir a main):** con `max_pipeline: 0`, postgres.js nunca reserva la conexión en `sql.begin` (`sent.length < max_pipeline` corta antes de `onexecute`) y lanza `UNSAFE_TRANSACTION`: fallaban crear pedidos y guardar productos. Arreglo en `shared/db/client.ts`: `db.transaction` va por un cliente aparte de 1 conexión con `max_pipeline: 1`, una transacción a la vez (sin pipelining); el resto de consultas sigue con `max_pipeline: 0`. Prueba: `pnpm exec jiti scripts/probar-transacciones.ts` (tabla temporal + ROLLBACK; no toca datos). **Probado** con un Postgres 18 local (`embedded-postgres` en `.cache/tools`) con las 12 migraciones: `main` reproduce el error (también en el flujo `/pedido`) y el arreglo pasa los 4 casos, registra el pedido #1001 con `unit_cost` y `next build` en modo `supabase`. **Sin probar:** el pooler real de Supabase (lo prueba Juan Pablo en el Mac).
- **Teléfono con código de país (2026-12-26, misma rama `claude/arreglo-transacciones`, opción B de Juan Pablo):** en `/pedido`, selector con bandera (Bolivia +591 por defecto, 17 países en `shared/lib/phone.ts`) y el número. Se guarda completo con «+» (`+59171234567`); si la clienta lo escribe con «+», vale ese. El servidor exige «+» y de 8 a 15 dígitos. El enlace de WhatsApp del panel usa el número tal cual; los pedidos viejos (sin «+») siguen con la regla anterior (código de la tienda si es más corto). Sin migración. **Probado:** 15 casos (armar, validar, enlace nuevo y viejo) y Chromium simulado a 320 px: pedido con Argentina → `+541112345678` en el panel y `wa.me/541112345678`.
- **⚠️ Conexiones colgadas (causa encontrada el 2026-12-15; arreglo aplicado el 2026-12-19, sin probar contra la base):** `next build` contra la base real sigue fallando por tiempo (60 s) **también con la `0010` aplicada**; la explicación del 2026-12-09 (la tabla que faltaba) era incompleta. Causa: postgres.js manda varias consultas seguidas por la misma conexión (pipelining, `max_pipeline` 100 por defecto) cuando hay más consultas a la vez que conexiones, y el pooler de Supabase en modo transacción deja esa conexión del servidor esperando para siempre («active / ClientRead»); luego se la entrega a otros clientes, que también se cuelgan, hasta que Postgres la corta a los 2 min (`statement_timeout`). Prueba (`.cache/tmp/hang5.mjs`, esperando entre casos a que no quede ninguna colgada): con `max_pipeline: 0` 5 de 5 bien (40 consultas con 10 conexiones y 4–8 con 1); por defecto, colgado todas las veces. **Arreglo:** `max_pipeline: 0` en `src/shared/db/client.ts` (aplicado el 2026-12-19). Bloqueaba el despliegue, porque Vercel compila contra la base: confirmar con el primer deploy.
- **Carrito en móvil y entrega en Bolivia (2026-12-07, sin commit):**
  - **Migración `0008_entrega_bolivia` aplicada** (autorizado por Juan Pablo): 3 columnas de texto en `orders`, default `''`. Después: 9 migraciones y 0 diferencias.
  - **Carrito:** el botón se ve siempre, junto al menú ☰ (antes `hidden md:flex`). El menú pasó de `z-1000` a `z-40`, porque tapaba el título y la ✕ de los paneles (`z-50`).
  - **Entrega:** departamento (lista de 9, obligatorio), ciudad (obligatoria, sugerida según el departamento, admite otra) y barrio o zona (opcional). Sale en WhatsApp, la confirmación y el panel (`shippingLines`).
  - **Probado** en chrome-headless-shell (simulado, 390 y 320 px), migración en PGlite, `tsc` + `eslint` y `next build`. **Sin probar:** iPhone real y pedido contra la base real.
- **«Productos que te pueden interesar» en el carrito (2026-12-07, sin commit):** feature nueva `src/features/recommendations/` (lógica y pesos en su `README.md`). Ordena por comprados juntos, categoría que complementa, más vendidos, marca y oferta; nunca agotados ni lo que ya está en el carrito. Sin migración. Probado: función pura, consultas en PGlite, chrome-headless-shell (simulado, y base real en solo lectura) y `next build`.
- **WhatsApp de pedidos:** ya está puesto en producción (visto el 2026-12-08).
- **Pendiente de Juan Pablo** (lo hace él, no empezar): commit, subir y desplegar; revisar `/admin/sales` con datos reales; cargar productos y categorías reales (hoy hay un producto y una categoría de prueba: «asdfa», «asdfasdf») y el texto de «Sobre mí»; comprobar que el WhatsApp tenga indicativo 591. Nombre, logos, ícono y fotos de portada ya están en la base.
- **Propuesto a Juan Pablo, sin respuesta:** que Novedades y Ofertas quepan en una sola pantalla (menos productos o tarjetas más pequeñas); recortar el margen transparente del logo, que se ve pequeño en el menú (unos 60 px de ancho).
- **Pendientes de producto** (preguntar antes de empezar): ~~páginas legales~~ (hechas el 2026-12-09), ~~SEO~~ (hecho el 2026-12-19; falta confirmar el dominio real), selector de temas (sin cambios), ~~costo de adquisición~~ (hecho el 2026-12-20), ~~si el título del hero debe ser editable~~ (hecho el 2026-12-09).
- **Costo de adquisición y ganancia** (Juan Pablo: «por ahora no hace falta»; solo explicado). Diseño propuesto: `products.cost_price` y `order_items.unit_cost` (copia del costo al vender), ambas `numeric(10,2)` que aceptan vacío, así que no afectan los datos actuales. Ganancia bruta = vendido − costo; descuento máximo = (precio − costo) / precio. El costo nunca debe llegar a la tienda pública. Por decidir: pedidos viejos sin costo (excluir o usar el actual), oferta por debajo del costo (avisar o impedir) y margen mínimo.
- **Anotado para luego (2026-12-07):** cambiar `ADMIN_EMAILS` por un rol en Supabase (`app_metadata.role = "admin"`, se marca con SQL en `auth.users`; el usuario no puede editarlo). Opciones que se le dieron a Juan Pablo: A) seguir con `ADMIN_EMAILS`, B) rol en Supabase (recomendada), C) cualquier usuario con sesión (descartada por riesgo si se activan los registros). Cambio: `shared/supabase/admin-access.ts` + `require-admin.ts` + `proxy`. Marcar admins en producción requiere su autorización.
- **Despliegue (2026-12-07):** el primer deploy en Vercel salió con datos de prueba y `/admin` roto porque faltaban las variables. Vercel: `NEXT_PUBLIC_DATA_PROVIDER`, `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` como **Config** (públicas por diseño); `SUPABASE_SECRET_KEY`, `DATABASE_URL` (6543), `ADMIN_EMAILS` y `ORDER_HASH_SALT` como secretas, sin prefijo. `DATABASE_URL_DIRECT` no va en Vercel. Tras cambiar variables `NEXT_PUBLIC_*` hay que redesplegar. Tras el redespliegue (revisado por el ORQUESTADOR, solo lectura, en `https://kristen-reyes-makeup-cosmetics.vercel.app`): todas las rutas 200, `/producto/no-existe` 404, `/admin/*` → login, datos e imágenes reales de Supabase, marca del panel aplicada (nombre de prueba «Juanito»).
- Lo que sigue en esta sección es el historial por tandas (sin orden estricto). Si algo contradice este bloque, vale este bloque.

**Tanda 2 — panel de admin y conexión a Supabase (2026-12-05, hecha por el ORQUESTADOR a pedido de Juan Pablo).** Probado en el Mac: `tsc` y `eslint src` 0/0, `next build` OK, y en `chrome-headless-shell` (modo simulado) crear categoría principal y subcategoría, crear producto con subcategoría, marca sugerida e imagen, filtro por categoría principal, catálogo con jerarquía, portada; sin errores de consola. En modo `supabase`, `/admin/*` redirige a `/admin/login`. **Sin probar contra una base real:** el proyecto de Supabase de `.env.local` no resuelve en DNS (pausado o borrado); Juan Pablo lo reactiva.

**Resumen del panel (2026-12-06):** `/admin` muestra el resumen (`admin/dashboard/`): activos/inactivos, agotados, poco stock (≤ 3, `LOW_STOCK_THRESHOLD`), valor del inventario, para reponer, más vendidos, últimos agregados y categorías sin productos. Se calcula en el cliente con `productsRepository.list()` (función pura `buildSummary`), sin proveedor nuevo. Probado en chrome-headless-shell (simulado).

**Base (2026-12-06):** Juan Pablo reactivó Supabase. La base tiene el **esquema viejo** (aplicado antes con push): faltan `products.marca`, `categories.parent_id`, `categories.is_active` y el bucket `product-images`. Por eso `db:migrate` (0000) fallaría; el camino es `db:push` + el SQL de `0001`, con autorización.

**Panel y datos de la tienda (2026-12-06):**
- **Layout propio del panel:** barra lateral en escritorio y pestañas en móvil, sin el menú de la tienda. La tienda pasó a `app/(store)/` con su `layout.tsx` (Navbar + `OrderPhoneProvider`); el `layout.tsx` raíz ya no pinta el Navbar.
- **WhatsApp de pedidos:** sale de la tabla `store_settings` (feature nueva `src/features/settings/`) y Kristen lo edita en `/admin/settings`; ya no es variable de entorno (`NEXT_PUBLIC_ORDER_WHATSAPP` y `cart/core/config.ts` eliminados).
- **Conexión a la base:** `adminDb` ahora es el mismo cliente que `db` (pooler). `DATABASE_URL_DIRECT` queda solo para drizzle-kit.
- **Seguridad:** `requireAdmin` se movió a `src/shared/supabase/require-admin.ts`.
- **Probado** en chrome-headless-shell (simulado): guardar número (rechaza uno corto), el enlace del carrito usa `wa.me/<número>`, panel en escritorio y móvil, login sin menú de la tienda, portada con menú; sin errores de consola.
- **Base actualizada (2026-12-06, autorizado por Juan Pablo):** se aplicó `drizzle/manual/2026-12-06_panel-admin.sql` (solo añade: `products.marca`, `categories.parent_id`/`is_active` + FK + índice, `store_settings` con RLS, bucket `product-images`) en vez de `drizzle-kit push`, porque la base tiene 10 políticas RLS, triggers (`products_set_updated_at`, `orders_set_updated_at`, `orders_sync_sale_count`) y FKs con otros nombres que no están en `schema.ts` y push los habría borrado. Base vacía (0 filas).
- **Probado contra la base real:** consultas del código (crear categorías y producto con marca y características, leer con relaciones, marcas, ajustes) en una transacción revertida; firma de subida al bucket con la secret key; `next build` + `next start` en modo `supabase`: portada y catálogo vacío OK, `/admin/*` → login, login rechaza un correo que no es admin y una contraseña incorrecta. **Falta:** que Juan Pablo inicie sesión y pruebe crear/editar con fotos (no tengo su contraseña).

**Portada a pantalla completa y sin assets en el código (2026-12-07):**
- **Orden (decisión de Juan Pablo):** ~~Novedades → hero~~ → desde el 2026-12-26 (rama `claude/hero-historias`): filas de más vendidos y novedades (con su fondo) → hero con fotos, textos del panel y tarjeta de asesoría → Categorías → Ofertas → «Sobre mí».
- **Pantalla completa:** cada sección usa `min-h-section` (`globals.css`: `100lvh` menos el menú). Es un mínimo: si el contenido es más alto, crece. Se usa `lvh` y no `dvh` para que la barra del iPhone no cambie el alto de la página.
- **Fotos del hero quietas:** `HeroBackdrop` va detrás de toda la portada (`sticky`, dentro de un `<main>` `relative isolate`); las demás secciones la tapan con `bg-background` y `Hero` es una ventana transparente. **Nunca meterla en algo que recorte** (`overflow-clip/hidden`, `clip-path`): Safari achica la capa a lo visible en ese momento y la foto sale cortada al deslizar. En Chrome no pasa.
- **Rotación (`BackGroundImage`):** las fotos se descargan por adelantado, se quedan montadas y solo se pasa a una que ya cargó.
- **Caché de imágenes:** `images.minimumCacheTTL` de 31 días en `next.config.ts` (cada foto subida tiene nombre único). En `pnpm dev` el navegador vuelve a consultar cada foto: la velocidad se prueba con `build` + `start`.
- **LCP:** `ProductGrid` con `aboveFold` carga de inmediato las 4 primeras fotos. Efecto conocido: Chrome cuenta la foto del hero como LCP de la portada aunque Novedades la tape.
- **iPhone:** `viewportFit: "cover"` en el layout de la tienda; layout, menú, pie y `SheetFooter` respetan `env(safe-area-inset-*)`.
- **Sin assets por defecto:** `public/` ya no existe. Sin logo, el menú escribe el nombre; sin fotos de portada, fondo oscuro; sin foto de producto, «Sin imagen». El modo `simulated` sigue, sin fotos. `.env.example` trae `supabase`.
- **«Agregar»** ya no se sale de la tarjeta en móvil (baja debajo de la cantidad).
- **Probado:** `pnpm check`, `next build`, chrome-headless-shell con datos reales (solo lectura) y medición de capas en el WebKit de macOS: antes la foto se dibujaba a 79–780 px según el scroll; ahora siempre a 780. **Sin probar:** carrito con un producto sin foto; «Sobre mí» a pantalla completa.
- **Cómo medir Safari sin abrirlo:** `.cache/tmp/webkit/probe.swift` (WKWebView en ventana transparente + `_caLayerTreeAsText`; no va a Git).

**Ventas y reglas de logos (2026-12-07):**
- **`/admin/sales` («Ventas»)**: periodos Hoy, 7 días, 30 días, Este mes (por defecto), Mes anterior y Todo (calculados en el navegador, con la hora de Kristen). Muestra vendido, pedidos, unidades, ticket promedio, por confirmar (pendientes), conteo por estado y los 10 productos con más ingresos. «Vendido» = confirmados, enviados y entregados, **por fecha del pedido** (no hay fecha de confirmación). Lógica pura `orders/core/sales-summary.ts` + `getSalesSummary(range)` (admin; lee los pedidos del periodo sin límite). Sin migración.
- **Logos e ícono:** `settings/core/brand-image-rules.ts`. Logo: PNG o WebP, ≤ 1 MB, ≥ 240 px de ancho, de cuadrado a 6:1; si no tiene fondo transparente se acepta con aviso. Ícono: PNG o WebP, ≤ 512 KB, ≥ 64 px, cuadrado (±10 %). Se revisa en el navegador al elegir (`ImagePicker` tiene `accept` y `validate`); el servidor rechaza al guardar una imagen de marca **nueva** que no sea PNG/WebP de `product-images/brand/` (las ya guardadas, como los JPG de prueba, no bloquean). El menú limita el logo a 40 px de alto y 160 px de ancho. `.ico` no se admite (el bucket no lo permite).
- **Probado** en chrome-headless-shell (simulado): JPG, logo chico, logo vertical e ícono no cuadrado rechazados con su mensaje; logo opaco con aviso; logo e ícono correctos aceptados y guardados; logo del menú 120×40. 3 pedidos, 2 confirmados → «Este mes» y «Hoy»: Bs 258, 2 pedidos, 2 unidades, ticket Bs 129, por confirmar Bs 129; «Mes anterior» en 0; vista móvil. `pnpm check` y `next build` OK. **Sin probar:** «Ventas» contra la base real (requiere sesión de admin).
- **Costo de adquisición:** solo explicado a Juan Pablo (factible sin tocar datos: columnas nuevas que aceptan vacío); no construido.

**Marca editable (2026-12-06):**
- En «Datos de la tienda», sección **Marca**: nombre de la empresa, logo para modo claro, logo para modo oscuro e ícono de la pestaña. Se suben a `product-images/brand/`. ~~Lo que quede vacío usa lo de siempre (`site.config.ts` y `public/`)~~ (desde el 2026-12-07 no hay imágenes por defecto); sin logo oscuro se usa el claro.
- El nombre sale en el menú (texto alternativo del logo), el pie, la portada, «Nosotros», el panel, el título de la pestaña y `og:site_name`. El título de la portada («Kristen / Beauty & Model») sigue siendo texto fijo del hero.
- `getStoreBrand()` / `getStoreSettings()` usan `cache` de React (una consulta por petición). `src/app/favicon.ico` pasó a `public/favicon.ico` (el de `app/` tapaba el que se suba). `.light` en `globals.css` fuerza el tema claro en una parte (vista previa del logo).
- `eslint.config.mjs` ignora `.cache/**`: `pnpm check` fallaba por los scripts temporales.
- **Migración `0007_marca_tienda`** (4 columnas en `store_settings`, solo añade): **aplicada el 2026-12-07** con `pnpm db:migrate` (autorizado por Juan Pablo). Después: 8 migraciones registradas y 0 diferencias con `drizzle/migrations`; la fila `main` conserva WhatsApp y moneda, y los campos de marca quedan vacíos (= los de siempre).
- **Probado** en chrome-headless-shell (simulado): guardar nombre, dos logos e ícono → título, pestaña, menú (claro y oscuro), pie y panel cambian; vaciar todo vuelve a lo de siempre; `/favicon.ico` 200; sin errores de consola. `pnpm check` OK.

**Base alineada con Drizzle y protección de pedidos (2026-12-06, opción B autorizada):**
- **Alineación:** se aplicó `drizzle/manual/2026-12-06_baseline-drizzle.sql`:
  - 5 FK renombradas;
  - 2 índices recreados;
  - quitadas las 10 políticas viejas;
  - registro `drizzle.__drizzle_migrations` con 0000–0005.
- **Verificación:** se compara la estructura de la base real con las migraciones aplicadas a un Postgres en memoria (PGlite en `.cache/tools/`, fuera de `package.json`) con `.cache/tmp/schema-diff.mjs`: **0 diferencias**. `drizzle-kit migrate` no hizo nada.
- **Primera migración con el flujo nuevo:** `0006_pedidos_antispam` (`orders.client_hash` + 2 índices), aplicada con `pnpm db:migrate`. Diferencias después: 0.
- **Protección de pedidos** (`orders/core/order-guard.ts`): campo trampa, 2 s mínimos, 5 por hora por conexión y 3 pendientes por teléfono.
  - Probado en chrome-headless-shell (simulado): rápido → rechazado; trampa → rechazado; teléfono A: #1001–#1003 bien y el 4.º rechazado; teléfono B: #1004–#1005 bien y el siguiente rechazado por conexión.
  - Las consultas de conteo se corrieron contra la base real (solo lectura).
- **Para Juan Pablo:**
  - `DATABASE_URL_DIRECT` en `.env.local` debe ser la URL de la **Session pooler** (5432), porque la Direct connection es solo IPv6. Las pruebas se hicieron pasándola en el comando, sin tocar `.env.local`.
  - Opcional: `ORDER_HASH_SALT` en `.env.local` y Vercel.

**Pedidos, descripción detallada, foto de categoría y portada (2026-12-06):**
- **Pedidos** (feature nueva `src/features/orders/`, con README).
  - El carrito lleva a `/pedido`: datos de entrega (nombre, teléfono, dirección, nota) y resumen.
  - «Realizar pedido por WhatsApp» registra el pedido como *Pendiente* con número (#1001…), vacía el carrito y abre WhatsApp con el mensaje.
  - Kristen lo busca en `/admin/orders` (por número, nombre o teléfono) y lo confirma, lo marca como enviado o entregado, o lo cancela.
  - Al confirmar se descuenta stock y suben los vendidos (trigger); al cancelar se devuelve.
  - El resumen del panel avisa los pendientes.
- **Descripción detallada:** `products.details`, campo en el formulario; en el producto sale como «Sobre este producto».
- **Foto de categoría:** en el formulario de categoría (carpeta `categories/` del bucket). Sale en `/productos`, en la portada y en la cabecera de `/categoria/<slug>`. `ImagePicker` pasó a `shared/ui`.
- **Portada:** fotos más bajas, para que los productos se vean sin bajar. Secciones: Novedades (8, con «Ver catálogo completo» que ahora funciona), Categorías, Ofertas (carrusel) y «Sobre mí» (solo si hay texto). `AutoScroll` eliminado.
- **Tema:**
  - tokens `success`, `warning`, `overlay` y `on-overlay` en `globals.css`, con la regla de no usar colores fijos;
  - colores fijos reemplazados;
  - las fuentes no se aplicaban porque `--font-heading` y `--font-sans` apuntaban a sí mismas; ahora Playfair y DM Sans.
- **Base:**
  - aplicado `drizzle/manual/2026-12-06_pedidos.sql` (autorizado);
  - auditoría en `docs/AUDITORIA-BASE.md`;
  - migraciones `0004_pedidos_detalles` y `0005_triggers_stock` para una base nueva.
- **Probado:**
  - simulado, en chrome-headless-shell: portada en escritorio y móvil, carrito → `/pedido` → errores → pedido #1001 → carrito vacío; panel: aviso en el resumen, búsqueda, confirmar, contadores por estado; descripción detallada; foto de categoría;
  - trigger, en transacción revertida contra la base real;
  - modo `supabase` (lectura): rutas 200 y `/admin/orders` → login;
  - `next build` OK.
- **Sin probar:**
  - crear un pedido real en la base de producción (no se escribió ninguno);
  - que se abra la app de WhatsApp: el navegador de pruebas no sale a internet. El mecanismo de la pestaña se probó con una URL local.
- **Decisiones tomadas después:** opción B y protección contra pedidos falsos (ver el bloque de arriba y la tabla de decisiones).

**Parte del cliente (2026-12-06):**
- **Rutas nuevas** en `app/(store)/`:
  - `/producto/[slug]` (galería, precio con oferta, stock, descripción, detalles, relacionados);
  - `/categoria/[slug]` (`CatalogPage` con la categoría fija + subcategorías);
  - `/productos` (categorías principales con sus subcategorías), `/productos/novedades` (24 más nuevos), `/productos/ofertas` (`onSale`);
  - `/nosotros` («Sobre mí» que Kristen edita en Datos de la tienda) y `/contacto` (WhatsApp + Instagram).
- **Menú:** desplegable «Categorías» con las principales de la base (`buildNavLinks`); «Blog» quitado; footer nuevo (`navigation/components/footer.tsx`). Las tarjetas enlazan al producto y muestran −% si hay oferta.
- **Ofertas:** «Precio anterior (opcional)» en el formulario de producto; si es mayor que el precio, el producto sale en Ofertas con precio tachado y −%.
- **Base:** aplicado `drizzle/manual/2026-12-06_ofertas-nosotros.sql` (autorizado) y antes `2026-12-06_ajustes-tienda.sql`.
- **Probado:**
  - simulado, en chrome-headless-shell: todas las rutas, menú, footer, carrito desde el producto, 404, «Sobre mí» editado y su página, validación del precio anterior;
  - modo `supabase` (lectura): todas las rutas responden 200 con los datos reales y `/producto/no-existe` da 404.
- **Aviso conocido:** `next-themes` registra «Encountered a script tag…» en consola al navegar (es de la librería, no de estas páginas).
- **Pendiente:** páginas legales y SEO (sitemap). (La foto por categoría se hizo el mismo día.)

**Moneda, portada y categorías desde el producto (2026-12-06):**
- **Moneda:** «Datos de la tienda» tiene moneda (BOB por defecto; también USD, COP, PEN, ARS, CLP, MXN, EUR). Los precios se formatean con `useFormatPrice()` de `@/shared/lib/currency-context` (`formatMoney` en `shared/lib/money.ts`); los layouts de la tienda y del panel ponen el `CurrencyProvider`. Se borraron las dos copias de `formatPrice` (es-CO).
- **Fotos de portada:** también en «Datos de la tienda». Se suben a `product-images/hero/`, con orden (flechas) y hasta 8 fotos. ~~Si no hay ninguna, la portada usa las 3 de `public/assets`~~ → 2026-12-07: fondo oscuro.
- **Subida compartida:** `shared/supabase/storage-actions.ts` + `upload-image.ts`.
- **Categoría desde el producto:** el formulario de producto permite crear la categoría («+ Nueva categoría»), principal o dentro de otra, y la deja elegida.
- **Probado** en chrome-headless-shell (simulado, segundo `next dev` con `NEXT_DIST_DIR=.cache/next-test` en el puerto 3101); sin errores de consola.
- `drizzle/manual/2026-12-06_ajustes-tienda.sql` (columnas `currency` y `hero_images`): aplicado el mismo día.
- **Nota para pruebas en paralelo:** `next dev` con `NEXT_DIST_DIR` reescribe `tsconfig.json`; se revierte con `git checkout -- tsconfig.json`.

**Para encender Supabase (Juan Pablo):**
1. Reactivar el proyecto y completar `.env.local` (y Vercel): `DATABASE_URL`, `DATABASE_URL_DIRECT`, `SUPABASE_SECRET_KEY`, `ADMIN_EMAILS`, `NEXT_PUBLIC_DATA_PROVIDER=supabase`. (El WhatsApp se pone en `/admin/settings`.)
2. Crear el usuario de Kristen en Authentication → Users (email + contraseña) y desactivar los registros públicos («Allow new users to sign up»).
3. Aplicar el esquema (requiere su autorización): base vacía → `pnpm db:migrate` (crea tablas, RLS y el bucket `product-images`). Si ya hay tablas de antes, decidir con el ORQUESTADOR (push + SQL de `0001`).

**Respuestas de Juan Pablo (Tanda 2, 2026-12-05):** Supabase: lo reactiva él. Login: email + contraseña con lista `ADMIN_EMAILS`. Categorías: con jerarquía, gestionadas desde el panel. Marca: texto libre que recuerda las ya usadas para reutilizarlas.

**Tanda 1 (histórico):**
**Tanda 1 — cerrada y revisada por el ORQUESTADOR (2026-12-05).** `tsc --noEmit` 0 errores y `eslint src` 0 errores / 0 avisos en todo el proyecto (VM). **Sin probar en el Mac:** `pnpm dev`, `next build`, el render de todo (drawer, catálogo, admin, componentes shadcn hechos a mano) y la persistencia del carrito. Sin commit: los cambios están en el árbol de trabajo (los renombres ya están en el índice por `git mv`).

**Siguiente paso:** Juan Pablo prueba en su Mac (`App: check` y `App: servidor` → `/`, `/productos/catalogo`, `/admin/products`) y responde las preguntas. Con eso se arma la Tanda 2.

**Tareas de Juan Pablo:**
- En `.env.local` y Vercel: agregar `DATABASE_URL`, `DATABASE_URL_DIRECT`, `NEXT_PUBLIC_ORDER_WHATSAPP`; quitar `NEXT_PUBLIC_KRISTEN_WHATSAPP`. Ver `.env.example`.
- Node ≥ 20.12 en el Mac (lo pide `drizzle.config.ts`, que usa `process.loadEnvFile`).

**Preguntas abiertas para Juan Pablo (Tanda 1):**
- **Base de datos (DATA):** ¿el esquema ya está aplicado en Supabase? ¿`marca` es texto obligatorio por producto o una tabla de marcas? Aplicar la columna requiere `db:generate` + `db:push` con autorización.
- **Categorías (CATALOG/DATA):** `Category` no tiene `parentId` y los productos cuelgan de subcategorías, así que filtrar por «Rostro», «Labios» u «Ojos» no devuelve nada. ¿Añadimos jerarquía o mostramos solo las categorías que tienen productos?
- **Precios de ejemplo:** en COP se ven como `$ 249`. ¿Los paso a valores realistas en pesos?
- **Navegación (LANDING):** los enlaces `/productos`, `/productos/novedades`, `/productos/ofertas`, `/nosotros`, `/blog` y `/contacto` llevan a páginas que no existen: ¿se crea la página, se quita el enlace o se redirige? Además, «Catálogo» y «VER CATÁLOGO COMPLETO» todavía no apuntan a `/productos/catalogo`.
- **Botón del carrito en móvil (LANDING/CART):** hoy está oculto en móvil (`hidden md:flex`) y además aparece dos veces en el menú. ¿Dónde va en móvil?
- **Textos:** las descripciones del layout y de `siteConfig` son de relleno. ¿Cuál es el texto real? ¿`kristenreyes.com` es el dominio real (para `metadataBase`)?
- **Carrito:** el carrito guarda una copia del producto, así que muestra el precio viejo si cambia. ¿Se refresca al abrir el carrito?
- **Catálogo:** ¿sirven los textos, el orden «más nuevos primero» y 12 productos por tanda? ¿Va el selector de cantidad también en el carrusel de la portada?
- **Admin:** ¿el slug cambia al renombrar (hoy no)? ¿Se descartan las características vacías (hoy sí)? ¿Qué muestra `/admin` (hoy es texto de prueba)? Falta la autenticación del admin.

**Decisiones técnicas del ORQUESTADOR en esta tanda (2026-12-05):** `.env.example` sale del `.gitignore` (`!.env.example`). ADMIN mantiene su copia de `formatPrice` (es-CO); unificarla en `@/shared/lib` queda para DATA si se quiere. Cuando las imágenes vengan de Supabase, hará falta `images.remotePatterns` en `next.config.ts` (lo hace el ORQUESTADOR).

**Tanda 1 (histórico):** fase A en paralelo con subagentes (DATA, LANDING, CART) y fase B (ADMIN, CATALOG). Todos los informes revisados con `tsc` y `eslint`.

**Respuestas de Juan Pablo (2026-12-05):** Next se queda en la raíz. CATALOG y CART son chats separados. Sin commit previo. El catálogo, el carrito y el footer no existían en otro lado. La marca es «Kristen Reyes». P1: las características se mantienen. P2: la variable pasa a `NEXT_PUBLIC_ORDER_WHATSAPP`. P3: subagentes autorizados. P4: commits a `main`.

## Cómo trabaja el ORQUESTADOR
- **Coordina y no escribe código de módulos** sin que Juan Pablo lo pida. Pide trabajo escribiendo la sección «Instrucciones del orquestador (pendientes)» del `.md` de cada chat, con casillas.
- **Tandas numeradas** con una tabla aquí (paso, chat, qué hace, a quién espera). En paralelo solo van los chats de carpetas distintas que no dependen uno del otro. Orden típico: DATA → features → prueba de Juan Pablo.
- **Modo subagentes** (solo si Juan Pablo lo autoriza): un `Agent` por chat con este encargo: «Eres el chat `<NOMBRE>`. Lee el `CLAUDE.md` de la raíz, el de tu carpeta y tu `<NOMBRE>.md`. Tu alcance es tu carpeta. Al terminar marca las casillas, añade filas al registro de cambios y escribe el Informe para el orquestador. No hagas commits ni edites otras carpetas. Si una decisión es de Juan Pablo, detente y escríbela como pregunta.» `Workflow` solo si Juan Pablo lo pide.
- **Revisión:** lee cada informe y lo verifica él mismo (`pnpm check`, `pnpm dev` y la ruta en el navegador headless del repo). Lo marca como revisado y escribe la tanda siguiente.
- **Decisiones:** las técnicas (rutas, estructura, librerías, formatos internos) las toma el orquestador, con fecha, y se las cuenta a Juan Pablo. Las de producto (qué hace, cómo se ve, qué se publica, costos, datos de Kristen) se preguntan juntas. Los subagentes no deciden: escriben la pregunta.
- **«Revisa» o «ya está»:** `git status`, `git log`, `pnpm check`, las casillas de cada `.md`. Luego cuenta qué se comprobó y qué no.
- **Commits:** solo cuando Juan Pablo los pide. Si pide solo el mensaje, se da y se recomienda `git add -A` desde la raíz.
- **Notificaciones:** `PushNotification` corto cuando necesita una respuesta o termina una tanda larga.
- **Cierre de tanda:** actualiza las tablas de chats, estado y decisiones de este archivo y `docs/`.

## Reglas para todas las sesiones
- Si la sesión arrancó en la carpeta de un módulo, **tu alcance es ese módulo**. LANDING incluye también `src/features/navigation/`.
- Solo el ORQUESTADOR edita `docs/`, este `CLAUDE.md`, `README.md` y los archivos de configuración de la raíz. `package.json` lo editan DATA (dependencias y scripts de base de datos) y el ORQUESTADOR.
- El ORQUESTADOR no edita código de módulos sin que Juan Pablo lo pida.
- Nada se despliega ni se escribe en la base de producción sin autorización explícita.
- Ningún borrado real de datos: los productos se **desactivan** (`isActive`), nunca se borran.
- **El repo es público.** Vulnerabilidades, hallazgos de AUDITORIA y secretos nunca van a Git ni a issues o PR. AUDITORIA solo lee el código y escribe en `auditoria/`.

## Límite de carpeta
- Fuera de esta carpeta no se crea, cambia ni borra nada. Leer fuera sí se puede.
- **Nada de instalaciones globales:** `brew`, `npm -g`, `pnpm add -g`, `corepack enable` global, `/Applications`. Lo que haga falta va dentro del repo, en carpetas que no van a Git (`.cache/`).
- **Cachés y temporales dentro del repo.** Todo comando que instale, compile, pruebe o renderice empieza con este bloque (funciona desde cualquier carpeta del repo):

```bash
R="$(git rev-parse --show-toplevel)"; mkdir -p "$R/.cache/tmp"
export TMPDIR="$R/.cache/tmp" npm_config_store_dir="$R/.cache/pnpm-store" npm_config_cache="$R/.cache/npm" \
  XDG_CACHE_HOME="$R/.cache/xdg" XDG_STATE_HOME="$R/.cache/state" COREPACK_HOME="$R/.cache/corepack" \
  NEXT_TELEMETRY_DISABLED=1 PATH="$R/node_modules/.bin:$PATH"
```
- **Nunca usar las apps del usuario para probar** (Chrome, Safari, Finder) ni su Papelera. Para pruebas en navegador se usa un `chrome-headless-shell` dentro de `.cache/`, con `--user-data-dir` en `.cache/`.
- **Permisos de Claude Code:** `.claude/settings.local.json` (no va a Git) permite solo los comandos concretos que hacen falta.
- Si una herramienta escribe fuera a pesar de esto, se anota en el informe. Si es más que un archivo de configuración pequeño, se detiene y se pregunta.

## Decisiones tomadas (no cambiar sin preguntar)
| Fecha | Quién | Decisión |
|---|---|---|
| 2026-12-26 | Juan Pablo | «Comprar ahora» y aviso al agregar al carrito; el diseño lo decide el ORQUESTADOR (ver «Comprar ahora y aviso al agregar» en el estado). |
| 2026-12-26 | Juan Pablo | La tarjeta de asesoría va dentro del hero: presentación a la izquierda y tarjeta a la derecha en computadora; apiladas y centradas en celular. |
| 2026-12-26 | Juan Pablo | En vez de la cita con fecha, una consulta por asesoría de maquillaje sin compromiso (sin fecha, todo opcional), en su propia sección debajo de Categorías; «Ver productos» con desplazamiento suave. |
| 2026-12-26 | Juan Pablo | El hero completo (fotos, presentación y cita) va debajo de las filas de Más vendidos y Novedades. |
| 2026-12-26 | Juan Pablo | Hero: presentación arriba y formulario corto de cita abajo; número personal de Kristen para citas en «Datos de la tienda» → «Portada». Cómo llega la cita lo eligió el ORQUESTADOR: WhatsApp con el mensaje escrito, sin guardar nada. |
| 2026-12-26 | Juan Pablo | Vuelve el hero con fotos y textos del panel, tal como estaba; las dos filas van justo después. |
| 2026-12-26 | Juan Pablo | Filas del hero con su propio fondo y tarjetas de siempre (no sobre las fotos), sin avance automático, infinitas solo hacia adelante. «Más vendidos» mezcla ventas y antigüedad (puntaje tipo Hacker News, sin migración). |
| 2026-12-26 | Juan Pablo | Portada sin la cuadrícula de Novedades encima del hero (opción A); los campos de texto del hero siguen en el panel aunque no se muestran. |
| 2026-12-26 | Juan Pablo | Hero: solo 2 filas infinitas (más vendidos y novedades), cada una con «Ver todo», fluidas como historias de Instagram, en computadora y celular. |
| 2026-12-26 | Juan Pablo | Teléfono del pedido con selector de país (bandera, Bolivia por defecto); se guarda con su código (E.164). Arreglar las transacciones en el código, sin volver atrás en Vercel (la tienda aún es de prueba). |
| 2026-12-26 | Juan Pablo | Seguridad: CSP con `script-src 'self' 'unsafe-inline'` (sin scripts de otros dominios; `'unsafe-eval'` solo en `pnpm dev`); panel con `ADMIN_EMAILS` (sin rol en Supabase); login con los límites de Supabase, sin CAPTCHA. HSTS solo en producción. |
| 2026-12-20 | Juan Pablo | Costo y ganancia en el panel (el costo nunca en la tienda pública). Líneas de pedido sin costo guardado usan el costo actual; precio bajo el costo o margen menor que el mínimo **avisa y deja guardar**; margen mínimo 30 %, editable. Commits y push a la rama en pasos pequeños. |
| 2026-12-20 | ORQUESTADOR | Datos privados del negocio (costo, margen mínimo) solo por acciones con `requireAdmin`; nunca por `getStoreSettings`/`getPolicies`, que son públicas. |
| 2026-12-15 | Juan Pablo | Chat AUDITORIA de seguridad (`auditoria/`). Sus hallazgos quedan fuera de Git porque el repo es público. |
| 2026-12-09 | Juan Pablo | Políticas: datos del responsable y textos en el panel (entrada «Políticas»); pago por QR y transferencia, envíos y devoluciones los escribe Kristen. Los datos de los pedidos no se borran. Textos del hero editables desde el panel. |
| 2026-12-08 | Juan Pablo | Redes sociales: una sola cuenta principal para contacto en toda la tienda. |
| 2026-12-05 | Juan Pablo | Next.js se queda en la raíz del repo (sin `web/`). Solo Next + Supabase, sin backend Python. |
| 2026-12-05 | Juan Pablo | Chats: LANDING, CATALOG, CART, ADMIN, DATA (CATALOG y CART separados). |
| 2026-12-05 | Juan Pablo | Marca visible: «Kristen Reyes». |
| 2026-12-05 | Juan Pablo | Los productos tienen características (`product_characteristics`, `ProductFull.characteristics`). |
| 2026-12-05 | Juan Pablo | ~~Número de pedidos en `NEXT_PUBLIC_ORDER_WHATSAPP`~~ → reemplazado el 2026-12-06: lo edita Kristen en el panel (`store_settings`). |
| 2026-12-05 | Juan Pablo | Commits a `main`, solo cuando él los pide. Modo subagentes autorizado. |
| anterior | Juan Pablo | Sin pagos en la plataforma: el pedido se envía a Kristen por WhatsApp. |
| anterior | Juan Pablo | Sin borrados reales: los productos solo se desactivan. Carrito solo en el cliente (Zustand + localStorage), sin tabla. |
| anterior | Juan Pablo | Precios: `numeric(10,2)` en la base, `number` en el dominio. ~~Formato `es-CO`~~ → 2026-12-06: la moneda la elige Kristen en el panel (tienda para Bolivia, BOB por defecto). |
| 2026-12-05 | ORQUESTADOR | Base técnica en `src/shared/` (`db/`, `domain/`, `supabase/`, `ui/`, `lib/`, `config/`). Alias de shadcn en `components.json` apuntan a `@/shared/...`. |
| 2026-12-05 | ORQUESTADOR | Cada feature expone su API en `index.ts`. `app/` y otras features importan solo de ahí. |
| 2026-12-05 | ORQUESTADOR | `store/` se dividió: lo de mostrar productos pasó a `catalog/` y el botón de compra a `cart/` (el nombre «store» chocaba con el store de Zustand). |
| 2026-12-05 | ORQUESTADOR | Datos detrás de contratos: cada feature define `<X>Repository` con un proveedor `simulated` (datos de ejemplo) y uno `supabase` en `<feature>/providers/<proveedor>/`. Solo `providers/supabase/` y `src/shared/db/` conocen Drizzle/Supabase. |
| 2026-12-05 | ORQUESTADOR | Servidor de desarrollo en el puerto **3100**. Script `pnpm check` = `tsc --noEmit` + `eslint`. |
| 2026-12-05 | Juan Pablo | Admin entra con email + contraseña (Supabase Auth); solo los emails de `ADMIN_EMAILS`. Categorías con jerarquía. Marca = texto libre con sugerencias de las ya usadas. |
| 2026-12-05 | ORQUESTADOR | Proveedor de datos por `NEXT_PUBLIC_DATA_PROVIDER` (`simulated` por defecto, `supabase`). Con `simulated` fuera de producción, `/admin` queda abierto para maquetar. |
| 2026-12-05 | ORQUESTADOR | Jerarquía de **dos niveles** (`categories.parent_id`); las categorías se desactivan (`is_active`), no se borran. Filtrar por una principal incluye sus subcategorías. |
| 2026-12-05 | ORQUESTADOR | Lecturas y escrituras van por Server Actions con Drizzle; el panel usa `adminDb` y `requireAdmin()` en cada acción. RLS activado sin políticas en todas las tablas (la API REST pública queda cerrada). |
| 2026-12-05 | ORQUESTADOR | Imágenes en el bucket público `product-images` (5 MB, solo imágenes): el servidor firma la subida con `SUPABASE_SECRET_KEY` y el navegador sube directo. Las imágenes quitadas de un producto no se borran de Storage. |
| 2026-12-06 | ~~ORQUESTADOR~~ | ~~No usar `drizzle-kit push`; cambios como SQL en `drizzle/manual/`~~ → reemplazado el mismo día por la opción B (abajo). |
| 2026-12-06 | Juan Pablo | **Opción B: Drizzle es la fuente de verdad.** La base de producción quedó igual a `drizzle/migrations/` (0 diferencias). Cambios de esquema: editar `schema.ts` → `pnpm db:generate --name <x>` → `pnpm db:migrate` (con autorización). Triggers y SQL que Drizzle no genera: `pnpm db:generate --custom`. **Nunca `db:push`.** `drizzle/manual/` queda solo como historial. Sin políticas RLS: la API REST pública está cerrada; la app entra por Drizzle. |
| 2026-12-06 | Juan Pablo | Contra pedidos falsos, la mejor opción sin servicios externos: campo trampa, tiempo mínimo de 2 s, máximo 5 pedidos por hora desde la misma conexión (hash de la IP con sal, `orders.client_hash`; nunca la IP) y 3 pendientes por teléfono en 24 h. Los pedidos pendientes no reservan stock (aceptado). |
| 2026-12-06 | Juan Pablo | Pedidos sin cuenta: confirmación en `/pedido` (nombre, teléfono, dirección), número de pedido, queda *Pendiente* y Kristen lo confirma a mano. El stock se descuenta al confirmar. |
| 2026-12-06 | ORQUESTADOR | Precios y nombres del pedido los pone el servidor desde la base. Un pedido «cuenta» (stock y vendidos) en confirmado, enviado y entregado (trigger `sync_sale_count`). Estilos: solo tokens del tema (`globals.css`), nunca colores fijos. |
| 2026-12-07 | Juan Pablo | Portada: el hero va después de Novedades y cada sección ocupa al menos la pantalla completa. Fotos del hero quietas en el fondo. |
| 2026-12-07 | Juan Pablo | Las imágenes (marca, portada, productos) salen solo de la base: sin assets por defecto en el código. Las pruebas se hacen con los datos reales. |
| 2026-12-05 | ORQUESTADOR | `middleware` → `src/proxy.ts` (Next 16), solo para `/admin/:path*`. Rutas: `/admin` es el resumen (desde 2026-12-06); panel en `app/admin/(panel)/`; login en `/admin/login`. Portada y catálogo con `revalidate = 60` y `revalidatePath` al guardar en el panel. |

## Screaming architecture
| Módulo | Carpeta | Qué dice el nombre | Antes |
|---|---|---|---|
| landing | `src/features/landing/` | Portada de la marca (hero, slideshow) | `features/home/`, `components/shared/` |
| navigation | `src/features/navigation/` | Navbar y footer de todas las páginas | `features/layout/` |
| catalog | `src/features/catalog/` | Mostrar y filtrar productos | `features/store/` |
| cart | `src/features/cart/` | Carrito y pedido por WhatsApp | `features/store/components/ui/buy-botton` |
| admin | `src/features/admin/` | Panel de Kristen | (igual) |
| orders | `src/features/orders/` | Pedidos: crear (tienda), gestionar y resumir ventas (panel) | — |
| recommendations | `src/features/recommendations/` | Qué productos sugerir según el carrito | — |
| settings | `src/features/settings/` | Datos de la tienda y marca que edita Kristen | — |
| policies | `src/features/policies/` | Datos legales y políticas (privacidad, términos, devoluciones, envíos) | — |
| profit | `src/features/profit/` | Costo, margen y ganancia (solo panel) | — |
| shared | `src/shared/` | Base técnica: base de datos, tipos de dominio, UI, config | `db/`, `lib/`, `components/ui/`, `features/store/core/types.ts` |

**Reglas de dependencia:** `app → features → shared`. Una feature usa a otra solo por su `index.ts`. `shared/` no importa de `features/`. Solo `src/shared/db/`, `src/shared/supabase/` y `providers/supabase/` conocen Drizzle/Supabase. Los componentes trabajan con los tipos de `@/shared/domain/types`.

**Orden de construcción:** DATA (tipos, UI, esquema) → CATALOG y CART → ADMIN → LANDING (portada con datos reales) → conexión a Supabase feature por feature.

## Stack y comandos
Next.js 16 (App Router), React 19, TypeScript, Tailwind v4 (`@theme inline`, OKLCH), shadcn/ui, Zustand, Supabase + Drizzle ORM, pnpm. Tema Velvet Mauve / Midnight Plum; Playfair Display + DM Sans.

```bash
# (bloque de cachés de arriba)
pnpm install
pnpm dev -p 3100     # http://localhost:3100
pnpm check           # tipos + lint, obligatorio antes de dar algo por terminado
```

**En la VM de Claude** (subagentes con `device_bash`: no hay `pnpm`, y `node_modules` tiene binarios de macOS): `pnpm check` se corre como `node node_modules/typescript/bin/tsc --noEmit --incremental false -p . && node node_modules/eslint/bin/eslint.js src`. **Nunca** se corre `pnpm/npm install` ni nada que escriba en `node_modules` desde la VM: si falta una dependencia, se anota para que Juan Pablo la instale en su Mac. `pnpm dev` y `next build` solo se prueban en el Mac.
