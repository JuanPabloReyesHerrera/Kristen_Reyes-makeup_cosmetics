# DATA

## 1. Resumen para el proyecto
- Base técnica común: base de datos, tipos de dominio, clientes Supabase, componentes shadcn y config de la marca.
- **Estado actual (2026-12-07):** **Drizzle es la fuente de verdad** (opción B). Producción tiene aplicadas `0000`–`0010` (2026-12-15) y 0 diferencias con `drizzle/migrations`. 7 tablas (incluida `store_settings`) con RLS activado y sin políticas (API pública cerrada; la app entra por Drizzle). Trigger `sync_sale_count` (stock al confirmar). Flujo: `schema.ts` → `pnpm db:generate --name <x>` → `pnpm db:migrate` con autorización; nunca `db:push`. Auditoría en `docs/AUDITORIA-BASE.md`. Lo que sigue en esta sección es histórico (Tanda 1).
- **Estado (2026-12-05, Tanda 1 cerrada por DATA):** esquema Drizzle con 6 tablas (`categories`, `products` con columna nueva `marca`, `product_characteristics`, `customers`, `orders`, `order_items`), enum `order_status`, relaciones. `db` (pooler) y `adminDb` (directo, salta RLS) en `db/client.ts`. `db/mappers.ts` activo y alineado con `domain/types.ts`. UI shadcn: `button`, `sheet`, `label`, `navigation-menu`, `collapsible`, `input`, `textarea`, `switch`, `select`, `badge`, `table`, `alert-dialog`. Scripts `db:*` y `.env.example` en la raíz. Clientes Supabase de navegador, servidor y middleware (el middleware no está conectado: no existe `src/proxy.ts`).
- **Cambió:** venía de `db/`, `lib/`, `components/ui/` y `features/store/core/`.
- **Deben saber los demás:** importen tipos de `@/shared/domain/types` y UI de `@/shared/ui/*`. Solo `db/`, `supabase/` y los `providers/supabase/` de cada feature conocen Drizzle/Supabase.

## 2. Contrato
- `domain/types.ts`: `Category`, `Product` (incluye `marca`), `ProductCharacteristic { label, value }`, `ProductFull` (= `Product` + `category` + `characteristics: ProductCharacteristic[]`), `Customer`, `Order` (con `items`), `OrderItem`, `OrderStatus`, `StoreSettings`, `StoreBrand`, `CurrencyCode`, `CartItem`, `Cart`, `CreateOrderInput`, `UpsertCustomerInput`. Precios `number` y fechas en ISO 8601.
- `db/client.ts`: `db`, `adminDb` (solo en el servidor). `db/mappers.ts`: `toCategory`, `toCharacteristic`, `toProduct`, `toProductFull`, `toCustomer`, `toOrder`, `toOrderItem` (filas → dominio) y los tipos de fila `CategoryRow`, `ProductRow`, `ProductCharacteristicRow`, `ProductFullRow`, `CustomerRow`, `OrderRow`, `OrderItemRow`. Solo para `db/` y `providers/supabase/`. `toProductFull` espera la fila con `with: { category: true, characteristics: true }`; `toOrder` espera la fila con `items`.
- `ui/*`: `button`, `sheet`, `label`, `navigation-menu`, `collapsible`, `input`, `textarea`, `switch` (`size: "sm" | "default"`), `select` (`Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectItem`, `SelectGroup`, `SelectLabel`, `SelectSeparator`, …), `badge` (`variant`: default, secondary, destructive, outline, ghost, link), `table` (`Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`), `alert-dialog` (`AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogFooter`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogAction`, `AlertDialogCancel`, …).
- Variables de entorno (ver `.env.example` en la raíz): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_DATA_PROVIDER`, `ADMIN_EMAILS`, `DATABASE_URL`, `DATABASE_URL_DIRECT` (solo drizzle-kit), `ORDER_HASH_SALT` (opcional).
- Scripts: `db:generate`, `db:migrate` (requiere autorización), `db:studio`. `db:push` existe pero **no se usa**. `drizzle.config.ts` carga `.env.local` con `process.loadEnvFile` y usa `DATABASE_URL_DIRECT` (o `DATABASE_URL` si falta).
- `config/site.config.ts`: `siteConfig` (nombre, clases de los logos, url; sin imágenes ni redes).
- `lib/phone.ts`: `PHONE_COUNTRIES` (ISO, nombre, código, bandera), `DEFAULT_PHONE_COUNTRY` (`BO`), `phoneCountry`, `internationalPhone(iso, local)` (→ `+591…`; si ya trae «+», vale ese), `hasCountryCode`.
- `lib/social.ts`: `SOCIAL_PLATFORMS`, `toSocialUrl` (usuario o enlace → enlace limpio), `socialHandle`, `socialLabel`, `primaryFirst`. `ui/social-icon.tsx`: `SocialIcon`.

## 3. Independencia
`shared/` no importa nada de `features/`.

## 4. Lo que necesita de otros chats y decisiones respondidas
- Decidido: `numeric(10,2)` → `parseFloat` en mappers → `number`; sin borrados reales; carrito sin tabla.
- **P1 respondida (Juan Pablo, 2026-12-05):** las características se mantienen. `ProductCharacteristic { label, value }` y `ProductFull.characteristics: ProductCharacteristic[]`.
- ~~P2: `NEXT_PUBLIC_ORDER_WHATSAPP`~~ → el número está en `store_settings` (2026-12-06).

## 5. Estado y pendientes
- **Migración `0010_politicas_y_portada` aplicada** el 2026-12-15 (autorizado). Producción en `0010`, 0 diferencias.
- **Hecho (2026-12-19, ORQUESTADOR a pedido de Juan Pablo):** `max_pipeline: 0` en `db/client.ts` (los tipos de postgres.js no declaran la opción: va en un objeto aparte). Falta probar `next build` contra la base real.
- Anotado para luego (sin construir): `products.cost_price` y `order_items.unit_cost` (aceptan vacío) para ganancia y descuento máximo; rol de admin en Supabase.

## 6. Instrucciones del orquestador (pendientes)
### Tanda 1 (2026-12-05) — sin esperas (fase A)
- [x] Agrega los componentes shadcn que faltan en `ui/`: `input`, `textarea`, `switch`, `select`, `badge`, `table`, `alert-dialog` (`pnpm dlx shadcn@latest add …` con el bloque de cachés; `components.json` ya apunta a `@/shared/ui`). Verifica que se crearon en `src/shared/ui/` y no en `src/components/`.
- [x] Vuelve a agregar `ProductCharacteristic` y `characteristics` a `ProductFull` en `domain/types.ts` (P1).
- [x] Descomenta y alinea `db/mappers.ts` con los tipos actuales (`marca`, `ProductFull`); importa de `./schema`.
- [x] Scripts `db:generate`, `db:push`, `db:studio` en `package.json`. **No corras `db:push`**: aplicar a Supabase requiere autorización.
- [x] Agrega a `.env.example` (créalo en la raíz, sin valores reales) todas las variables que usa el código. Avisa a Juan Pablo de las que faltan en su `.env.local`.
- [x] `pnpm check` sin errores en tu carpeta. Escribe el Informe.

## 7. Informe para el orquestador
**Fecha:** 2026-12-05 · **Tanda 1** · chat DATA (subagente).

**Qué hice**
1. **Componentes shadcn** `input`, `textarea`, `switch`, `select`, `badge`, `table`, `alert-dialog` en `src/shared/ui/`. La VM y el contenedor no llegan a `ui.shadcn.com` (proxy 403), así que **no se usó la CLI**: tomé las fuentes oficiales del repo de shadcn en GitHub (`apps/v4/registry/bases/radix/ui/<nombre>.tsx`) y apliqué el estilo `radix-nova` sustituyendo cada clase `cn-*` por su `@apply` de `apps/v4/registry/styles/style-nova.css` (lo mismo que hace la CLI). Imports ajustados a `@/shared/lib/utils`, `@/shared/ui/button`, iconos de `lucide-react`. Clases `cn-*` sin regla en nova (`cn-menu-target`, `cn-font-heading`, `cn-select-viewport`, …) se quitaron, como hace la CLI. Solo usan paquetes que ya están (`radix-ui`, `class-variance-authority`, `lucide-react`): **no hay dependencias nuevas**. Nada en `src/components/`.
2. **`domain/types.ts`:** vuelve `ProductCharacteristic { label, value }` y `ProductFull.characteristics` (P1).
3. **`db/mappers.ts`:** descomentado y alineado: importa tipos de `./schema` vía `$inferSelect` (tipos `*Row` exportados), `toProduct` incluye `marca`, `toProductFull` devuelve `ProductFull` tipado, `toOrderItem` usa `toProductFull` (porque `OrderItem.product` es `ProductFull`). Se quitó `ProductWithCategory` (ya no existe en el dominio).
4. **`db/schema.ts`:** añadida la columna `marca text not null default ''` a `products`, porque `Product.marca` existe en el dominio y lo usan admin, cart y catalog, pero no estaba en la base. Ver pregunta Q1.
5. **`package.json`:** scripts `db:generate`, `db:push`, `db:studio` (drizzle-kit). No se tocaron dependencias.
6. **`drizzle.config.ts`:** carga `.env.local` con `process.loadEnvFile` (drizzle-kit no lo lee solo) y usa `DATABASE_URL_DIRECT` con respaldo a `DATABASE_URL` (push/migraciones por el pooler de transacciones suelen fallar).
7. **`.env.example`** en la raíz, sin valores: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `DATABASE_URL`, `DATABASE_URL_DIRECT`, `NEXT_PUBLIC_ORDER_WHATSAPP`.

**Cómo lo probé:** `tsc --noEmit --incremental false -p .` → **0 errores en todo el proyecto**. `eslint src` → 3 errores y 3 avisos, **ninguno en `src/shared/`** (`eslint drizzle.config.ts src/shared` limpio). Fuera de mi carpeta: `admin/products/components/deactivate-product-dialog.tsx:31` (`react/no-unescaped-entities` ×2), `admin/products/components/product-form-sheet.tsx:84` (`react-hooks/set-state-in-effect`); avisos `no-img-element` en `admin/.../product-image-uploader.tsx:38` y `catalog/.../product-card.tsx:26`, `exhaustive-deps` en `catalog/hooks/use-carousel.ts:161`.

**Qué no probé:** el aspecto visual de los componentes nuevos (sin `pnpm dev` en la VM); `drizzle-kit` (no se corrió ningún `db:*`); `process.loadEnvFile` en el Mac (requiere Node ≥ 20.12). Los componentes pueden diferir en detalles de clases respecto a lo que daría `pnpm dlx shadcn@latest add` hoy (p. ej. el `button.tsx` del repo tiene `hover:scale-105` propio).

**Bloqueos:** ninguno. Red a `ui.shadcn.com` bloqueada (resuelto con GitHub raw).

**Avisos para otros chats / ORQUESTADOR**
- **ORQUESTADOR:** `.gitignore` tiene `.env*`, que **ignora `.env.example`**. Hace falta añadir `!.env.example` (archivo de la raíz, no es de mi alcance).
- **Juan Pablo:** en `.env.local` faltan `DATABASE_URL`, `DATABASE_URL_DIRECT` y `NEXT_PUBLIC_ORDER_WHATSAPP`; sigue la antigua `NEXT_PUBLIC_KRISTEN_WHATSAPP` (renombrarla según P2). Tiene `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. El README menciona `SUPABASE_SERVICE_ROLE_KEY` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`, que el código no usa (corregir README).
- **ADMIN / CATALOG:** ya pueden importar `@/shared/ui/{input,textarea,switch,select,badge,table,alert-dialog}`. `ProductFull.characteristics` es obligatorio. Los `providers/supabase/` deben consultar con `with: { category: true, characteristics: true }` y pasar la fila a `toProductFull`.
- **CART:** el número va en `process.env.NEXT_PUBLIC_ORDER_WHATSAPP` (aún no lo lee nadie; si se prefiere centralizarlo en `siteConfig`, pídelo a DATA).
- **ORQUESTADOR:** el middleware de Supabase sigue sin conectar (`src/proxy.ts` no existe).
- **Dependencias a instalar:** ninguna.

**Preguntas para Juan Pablo**
- **Q1 (`marca`):** añadí `products.marca` como texto obligatorio con valor por defecto `''`. ¿La marca es obligatoria al crear un producto, o puede quedar vacía? ¿Prefieres que sea una tabla de marcas aparte (filtrar por marca en el catálogo)? Además, para que exista en Supabase hay que correr `pnpm db:generate` y aplicar la migración (`db:push`), lo que **necesita tu autorización**.
- **Q2:** ¿el esquema ya está aplicado en Supabase? Si sí, conviene generar la migración base antes de aplicar la de `marca`.

## 8. Registro de cambios
| Fecha | Cambio | Archivos | Cómo se probó |
|---|---|---|---|
| 2026-12-05 | DATA: componentes shadcn `input`, `textarea`, `switch`, `select`, `badge`, `table`, `alert-dialog` (estilo radix-nova desde las fuentes de shadcn en GitHub) | `src/shared/ui/*.tsx` | `tsc` 0 errores; `eslint src/shared` limpio |
| 2026-12-05 | DATA: `ProductCharacteristic` y `ProductFull.characteristics` (P1) | `src/shared/domain/types.ts` | `tsc` 0 errores |
| 2026-12-05 | DATA: mappers activos y alineados; columna `products.marca` en el esquema (no aplicada a Supabase) | `src/shared/db/mappers.ts`, `src/shared/db/schema.ts` | `tsc` 0 errores |
| 2026-12-05 | DATA: scripts `db:generate`, `db:push`, `db:studio`; `drizzle.config.ts` carga `.env.local` y usa `DATABASE_URL_DIRECT`; `.env.example` | `package.json`, `drizzle.config.ts`, `.env.example` | `tsc` 0 errores; no se corrió drizzle-kit |
| 2026-12-05 | ORQUESTADOR: creado `shared/` y movidos `db/`, `lib/`, `components/ui/`, tipos y mappers; alias de `components.json` y ruta del esquema en `drizzle.config.ts` | `src/shared/**`, `components.json`, `drizzle.config.ts` | `tsc --noEmit` sin errores de rutas |
| 2026-12-05 | ORQUESTADOR (Tanda 2): `categories.parent_id` + `is_active`, RLS en las 6 tablas, `products.updated_at` con `$onUpdate`; `Category.parentId/isActive`; `config/data-provider.ts`, `supabase/admin.ts` (secret key), `supabase/admin-access.ts`, `supabase/storage.ts`; middleware solo protege `/admin`; migraciones `drizzle/migrations/0000_init.sql` y `0001_storage_product_images.sql` (sin aplicar); script `db:migrate` | `shared/**`, `drizzle/`, `package.json` | `tsc`, `drizzle-kit generate` |
| 2026-12-06 | ORQUESTADOR: tabla `store_settings` (fila `main`, `order_whatsapp`, RLS), tipo `StoreSettings`; `adminDb` = `db` (pooler); `requireAdmin` movido a `supabase/require-admin.ts` | `db/schema.ts`, `db/client.ts`, `domain/types.ts`, `supabase/require-admin.ts` | `tsc`, `next build` |
| 2026-12-06 | ORQUESTADOR: pedidos sin cuenta (`orders.number/customer_name/customer_phone`, `order_items.product_name`), `products.details`, reglas CHECK, FK de características, trigger de stock; tipos `Order`/`OrderItem`/`CreateOrderInput` nuevos; tokens de tema; `ImagePicker` e `imageSrc` en shared. Ver `docs/AUDITORIA-BASE.md` | `db/schema.ts`, `db/mappers.ts`, `domain/types.ts`, `drizzle/**` | transacción revertida + aplicado y verificado |
| 2026-12-06 | ORQUESTADOR (opción B): base alineada con `drizzle/migrations` (FK renombradas, índices, sin políticas, registro de migraciones); flujo `db:generate` → `db:migrate`, nunca `db:push`. `0006_pedidos_antispam` (`orders.client_hash`) | `db/schema.ts`, `drizzle/**` | diff de estructura contra PGlite: 0; `db:migrate` |
| 2026-12-07 | ORQUESTADOR: marca editable (`store_settings.store_name/logo_light/logo_dark/favicon`), tipo `StoreBrand`, carpeta `brand` en Storage; `.light` en `globals.css`; `ImagePicker` deja sobrescribir la clase de la vista previa. Migración `0007_marca_tienda` **aplicada** (autorizado) | `db/schema.ts`, `domain/types.ts`, `supabase/storage*.ts`, `ui/image-picker.tsx`, `drizzle/migrations/0007_*` | `pnpm db:migrate`; 0 diferencias; chrome-headless-shell (simulado) |
| 2026-12-07 | ORQUESTADOR: `ImagePicker` acepta `accept` y `validate` (muestra error o aviso bajo la foto) | `ui/image-picker.tsx` | chrome-headless-shell (reglas de logos) |
| 2026-12-07 | ORQUESTADOR: sin imágenes por defecto (`StoreBrand` puede traer `""`), utilidad `min-h-section`, `SheetFooter` respeta el borde inferior del iPhone | `config/site.config.ts`, `domain/types.ts`, `ui/sheet.tsx`, `app/globals.css` | `pnpm check`, `next build` |
| 2026-12-07 | ORQUESTADOR: `orders.shipping_department/shipping_city/shipping_neighborhood` (migración `0008_entrega_bolivia`, **aplicada**, autorizado); `NativeSelect` | `db/schema.ts`, `db/mappers.ts`, `domain/types.ts`, `ui/native-select.tsx`, `drizzle/migrations/0008_*` | PGlite (pedido anterior, inserción sin y con los campos); `pnpm db:migrate`, 0 diferencias |
| 2026-12-08 | ORQUESTADOR: `store_settings.social_links` (migración `0009_redes_sociales`, **aplicada**, autorizado), tipos `SocialLink` y `SocialPlatform`; redes fuera de `site.config.ts` | `db/schema.ts`, `domain/types.ts`, `lib/social.ts`, `ui/social-icon.tsx`, `config/site.config.ts` | PGlite, 24 casos de enlaces, chrome-headless-shell (simulado) |
| 2026-12-09 | ORQUESTADOR: tabla `store_policies` y `store_settings.hero_eyebrow/hero_title/hero_subtitle/hero_text` (migración `0010_politicas_y_portada`, **aplicada el 2026-12-15**, autorizado); tipo `StorePolicies`; `CreateOrderInput.acceptsPolicies`; carpeta `payments` en Storage | `db/schema.ts`, `domain/types.ts`, `supabase/storage*.ts` | PGlite, base real en transacción revertida (0 diferencias) |
| 2026-12-19 | ORQUESTADOR: `max_pipeline: 0` en `db/client.ts`; `siteUrl` en `config/site.config.ts` (`NEXT_PUBLIC_SITE_URL` → dominio de producción de Vercel → localhost) | `db/client.ts`, `config/site.config.ts` | `pnpm check`, `next build` simulado; sin probar contra la base real |
| 2026-12-20 | ORQUESTADOR: `products.cost_price`, `order_items.unit_cost`, `store_settings.min_margin_percent` (migración `0011_costo_y_ganancia`, **sin aplicar**: la aplica Juan Pablo); tipo `AdminProduct` y `toAdminProduct` (solo panel; `toProduct` no copia el costo) | `db/schema.ts`, `db/mappers.ts`, `domain/types.ts`, `drizzle/migrations/0011_*` | PGlite (0000–0011; costo negativo rechazado), `pnpm check` |
| 2026-12-26 | ORQUESTADOR: `db.transaction` por un cliente propio (1 conexión, `max_pipeline: 1`, una a la vez): `max_pipeline: 0` rompía `sql.begin` (`UNSAFE_TRANSACTION` en producción). Script `scripts/probar-transacciones.ts` | `db/client.ts`, `scripts/probar-transacciones.ts` | Postgres local con 0000–0011: error reproducido en main; arreglo 4/4, pedido #1001, `next build` |
| 2026-12-26 | ORQUESTADOR: `lib/phone.ts` (países y número con código, E.164) para el teléfono de `/pedido` | `lib/phone.ts` | 15 casos con jiti; Chromium simulado |
| 2026-12-26 | ORQUESTADOR: `store_settings.appointment_whatsapp` y `StoreSettings.appointmentWhatsapp` (número para citas de maquillaje). Migración `0012_cita_maquillaje` **sin aplicar** (la aplica Juan Pablo antes de desplegar) | `db/schema.ts`, `domain/types.ts`, `drizzle/migrations/0012_*` | Postgres local con 0000–0012; `pnpm check` |
