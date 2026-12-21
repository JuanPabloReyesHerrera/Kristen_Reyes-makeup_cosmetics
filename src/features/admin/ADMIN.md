# ADMIN

## 1. Resumen para el proyecto
- Panel donde Kristen administra la tienda.
- **Estado actual (2026-12-07, commit `743a499`):** panel con layout propio y login (Supabase Auth). Secciones: Resumen (con aviso de pedidos pendientes), Ventas (`/admin/sales`: vendido por periodo y productos más vendidos), Pedidos (`/admin/orders`: búsqueda, filtro por estado, confirmar/enviar/entregar/cancelar, WhatsApp a la clienta), Productos (descripción corta y detallada, precio anterior = oferta, marca sugerida, categoría nueva desde el formulario), Categorías (jerarquía de dos niveles y foto), Datos de la tienda (marca: nombre, logo claro/oscuro, ícono; WhatsApp; moneda; fotos de portada; «Sobre mí»). Proveedores `simulated` y `supabase` funcionando contra la base real. Ver `README.md`. Lo que sigue en esta sección es histórico (Tanda 1).
- **Estado (2026-12-05):** `products/` tiene el CRUD completo en la interfaz (lista con filtros, crear, editar, desactivar y reactivar, editor de características e imágenes) detrás de `ProductsRepository` con el proveedor `simulated` (datos de ejemplo en `products/providers/simulated/sample-products.ts`), en `/admin/products`. `/admin` es un marcador de posición («hola…»). Este código **nunca se commiteó**.
- **Compila (2026-12-05, Tanda 1):** `tsc` 0 errores y `eslint` sin errores ni avisos en `admin/` y `app/admin/`.

## 2. Contrato
- `index.ts` → `DashboardPage`, `ProductsPage`, `OrdersPage({ storeWhatsapp })`, `SalesPage`, `CategoriesPage`, `SettingsPage`, `AdminShell({ showSignOut, storeName })`, `LoginForm`, `isAdminAuthRequired`.
- Interno (no sale por `index.ts`): `products/core/products-repository.ts`
  - `ProductsRepository { list(filters?): Promise<AdminProduct[]>; listCategories(): Promise<Category[]>; create(input): Promise<AdminProduct>; update(id, input): Promise<AdminProduct>; setActive(id, isActive): Promise<AdminProduct>; listBrands(): Promise<string[]>; uploadImage(file): Promise<string> }`. **Sin `delete`**: los productos se desactivan.
  - `ProductsListFilters { search?, categoryId?: string | "all", status?: "all" | "active" | "inactive" }`.
  - `ProductInput { name, marca, categoryId, price: number, compareAtPrice: number | null, costPrice: number | null, count: number, description, details, isActive, images: string[], characteristics: ProductCharacteristic[] }`.
  - Proveedores: `providers/simulated/` (en memoria, se pierde al recargar) y `providers/supabase/` (Server Actions con `requireAdmin()`).

## 3. Independencia
Interfaz detrás de contratos. Las escrituras reales van por Server Actions en `providers/supabase/`, nunca directas desde el cliente.

## 4. Lo que necesita de otros chats y decisiones respondidas
- Necesita de DATA: los 7 componentes shadcn; `ProductFull` con `characteristics` (P1: se mantienen).
- Decidido: sin borrados reales; precio como texto mientras se edita y `number` al enviar.

## 5. Estado y pendientes
- Publicado en Vercel (2026-12-07). Juan Pablo probó los pedidos en producción.
- Ventas (`/admin/sales`): sin probar contra la base real.
- Anotado para luego: rol de admin en Supabase en vez de `ADMIN_EMAILS`; costo de adquisición y ganancia. Ver el `CLAUDE.md` de la raíz.

## 5b. Tanda 2 (2026-12-05, ORQUESTADOR a pedido de Juan Pablo)
- **Categorías** (`categories/`): `CategoriesRepository { list, create, update, setActive }`, `validateCategoryInput` (dos niveles, sin ciclos), `sortAsTree`/`categoryLabel`. Pantalla `/admin/categories`. Proveedores `simulated` (en memoria, compartido con productos) y `supabase`.
- **Productos:** el contrato suma `listBrands()` y `uploadImage(file)`; `validateProductInput` y `categoryWithChildren`. Formulario: categoría obligatoria con «Principal › Sub», marca con `<datalist>` de marcas usadas, imágenes que se suben al guardar, errores y estado «Guardando…». Proveedor `supabase` en `products/providers/supabase/` (Server Actions con `adminDb`; características se reemplazan al editar; slug único y fijo al renombrar).
- **Auth** (`auth/`): `signIn`/`signOut` (Server Actions), `requireAdmin()` en cada acción del panel, `LoginForm`. `AdminShell` con navegación y «Cerrar sesión».
- **API pública:** `ProductsPage`, `CategoriesPage`, `AdminShell`, `LoginForm`, `isAdminAuthRequired`.
- Respondidas: el slug no cambia al renombrar; las características vacías se descartan.

## 6. Instrucciones del orquestador (pendientes)
### Tanda 1 (2026-12-05) — espera a DATA (fase B)
- [x] Corrige los errores de tipos y los 3 de lint.
- [x] Define `ProductsRepository` y su proveedor `products/providers/simulated/` con los datos de ejemplo; `ProductsPage` lo usa en vez de importar los mocks directamente.
- [x] Decide si usar `formatPrice` de `@/features/catalog` o mantener la copia (decisión técnica; anótala).
- [x] `pnpm check` sin errores en tu carpeta. Escribe el Informe.
### Siguiente (no empezar aún)
- [x] Autenticación del admin (Supabase Auth, email + contraseña, `ADMIN_EMAILS`). Tanda 2.
- [x] Resumen en `/admin` (`dashboard/`, 2026-12-06): tarjetas de totales y listas (reponer, más vendidos, últimos, categorías vacías).

## 7. Informe para el orquestador
**Fecha:** 2026-12-05 · **Tanda 1** · chat ADMIN (subagente).

**Qué hice**
1. **Contrato** `products/core/products-repository.ts`: `ProductsRepository` (`list`, `listCategories`, `create`, `update`, `setActive`, sin `delete`), `ProductsListFilters`, `ProductInput`, y las funciones puras `matchesFilters` y `slugify` (antes `slugify` estaba en la página).
2. **Proveedor simulado** `products/providers/simulated/simulated-products-repository.ts` (`createSimulatedProductsRepository()`): en memoria, asíncrono, devuelve `ProductFull` (con `category` resuelta y `characteristics`), copia los objetos para que la interfaz no mute el estado interno. Los datos de ejemplo se movieron de `products/lib/mock-products.ts` a `products/providers/simulated/sample-products.ts` (mismo contenido). `products/providers/index.ts` exporta `productsRepository` (el proveedor activo).
3. **`ProductsPage`** ya no importa los mocks: carga categorías y lista con el repositorio (la lista filtrada la hace `list(filters)`; el total, `list()`), y después de crear, editar, desactivar o reactivar vuelve a leer. Las características del formulario ahora se guardan y se precargan al editar (antes se descartaban).
4. **Lint:** comillas del diálogo cambiadas a «» (`deactivate-product-dialog.tsx`); el `useEffect` que reiniciaba el formulario se quitó: el formulario toma sus valores iniciales en `useState` y la página le da una `key` nueva en cada apertura (`formKey`). `<img>` del uploader con `eslint-disable-next-line` justificado (vista previa de blob URL).
5. **Tipos:** `ProductsTable` y `ProductFormSheet` reciben `ProductFull`.
6. **`formatPrice`:** se mantiene la copia local (ver Registro).

**Cómo lo probé**
- `tsc --noEmit --incremental false -p .` → 0 errores en todo el proyecto.
- `eslint src` → 0 errores; 1 aviso, fuera de mi carpeta (`catalog/components/ui/product-card.tsx:26`, `no-img-element`). Nada en `admin/` ni `app/admin/`.
- Prueba en Node del proveedor simulado (compilado a `.cache/tmp/admin-smoke/`): 6 productos y 4 categorías, filtros por categoría, búsqueda y estado, `create` con slug sin tildes (`rubor-nandu`), categoría y características, `setActive(false)`, `update` (cambia la portada), aislamiento de mutaciones y que no exista `delete`.

**Qué no probé:** la interfaz en el navegador (`pnpm dev` no corre en la VM): abrir/cerrar el sheet con la `key`, la animación de apertura, los selects y el diálogo. Conviene que el ORQUESTADOR o Juan Pablo abran `/admin/products` en el puerto 3100.

**Avisos**
- La carpeta `.cache/tmp/admin-smoke/` quedó con los JS compilados de la prueba (no se pudo borrar desde la VM; está en `.cache/`, fuera de Git).
- Los cambios del simulado se pierden al recargar (esperado). Las imágenes nuevas se guardan como blob URL: al recargar o en otra pestaña no existen. La subida real (Supabase Storage) queda para el proveedor `supabase`.
- `src/app/admin/page.tsx` sigue con el texto de prueba («hola… asdfasddsđđš»); no lo cambié porque qué muestra el dashboard es decisión de producto.
- `products/lib/` solo contiene ya `format-price.ts`.

**Cómo se haría el proveedor `supabase`** (no implementado): `products/providers/supabase/actions.ts` con `"use server"` y una función por método del contrato, usando `adminDb` de `@/shared/db/client` (solo en el servidor). Lecturas con `db.query.products.findMany({ with: { category: true, characteristics: true }, where: … })` y cada fila por `toProductFull`. `create`/`update` en una transacción: fila de `products` + reemplazo de sus `product_characteristics`; `price` como string para `numeric(10,2)`. `setActive` solo actualiza `is_active` y `updated_at`. Un objeto `supabaseProductsRepository` que llame a esas acciones cumple `ProductsRepository`, y se activa cambiando `providers/index.ts`. Antes hace falta la autenticación del admin para proteger las acciones.

**Preguntas para Juan Pablo**
- ¿El slug debe cambiar al renombrar un producto? Hoy (simulado) se conserva el original para no romper enlaces.
- ¿Las características vacías se descartan al guardar? Hoy se quitan las filas con etiqueta y valor vacíos.

## 8. Registro de cambios
| Fecha | Cambio | Archivos | Cómo se probó |
|---|---|---|---|
| 2026-12-05 | ORQUESTADOR: imports corregidos (`@/feature/` → `@/shared/domain/types`, `@/components/ui` → `@/shared/ui`), creado `index.ts` | `admin/**`, `app/admin/products/page.tsx` | `tsc --noEmit`: quedan solo los componentes que faltan |
| 2026-12-05 | ADMIN: contrato `ProductsRepository` (sin `delete`) y proveedor `simulated` en memoria; `ProductsPage` usa el repositorio; mocks movidos a `providers/simulated/sample-products.ts`; características se guardan y precargan | `products/core/products-repository.ts`, `products/providers/**`, `products/components/products-page.tsx`, `products-table.tsx`, `product-form-sheet.tsx` | `tsc` 0 errores; prueba en Node del proveedor |
| 2026-12-05 | ADMIN: lint corregido (comillas «» en el diálogo; reinicio del formulario con `key` en vez de `useEffect`; `eslint-disable` justificado en la vista previa `<img>`) | `deactivate-product-dialog.tsx`, `product-form-sheet.tsx`, `products-page.tsx`, `product-image-uploader.tsx` | `eslint src`: 0 errores, 0 avisos en `admin/` |
| 2026-12-05 | ADMIN (decisión técnica): se mantiene `formatPrice` local (`products/lib/format-price.ts`, es-CO/COP sin decimales) en vez del de `@/features/catalog`: el módulo queda copiable sin depender de catalog, que lo está cambiando en paralelo. Si se quiere uno solo, lo natural es moverlo a `@/shared/lib` (DATA) | `products/lib/format-price.ts` | — |
| 2026-12-05 | ORQUESTADOR (Tanda 2): categorías con jerarquía, proveedor `supabase` de productos y categorías, subida a Storage, marcas sugeridas, login y `AdminShell` | `admin/**`, `app/admin/**` | `tsc`/`eslint` 0/0, `next build`, prueba en chrome-headless-shell (simulado) |
| 2026-12-06 | ORQUESTADOR: `AdminShell` recibe `storeName` (el nombre de la marca de Datos de la tienda) | `components/admin-shell.tsx`, `app/admin/(panel)/layout.tsx` | chrome-headless-shell (simulado) |
| 2026-12-06 | ORQUESTADOR: `/admin/orders` (búsqueda, filtro por estado, ficha con cambio de estado y WhatsApp a la clienta), aviso de pendientes en el resumen, «Descripción detallada» en productos, foto en categorías (`uploadImage` en `CategoriesRepository`) | `orders/**`, `dashboard/components/dashboard-page.tsx`, `products/**`, `categories/**` | chrome-headless-shell (simulado) |
| 2026-12-07 | ORQUESTADOR: `/admin/sales` («Ventas»): periodos, tarjetas (vendido, unidades, ticket promedio, por confirmar), conteo por estado y productos más vendidos; enlace en la navegación | `sales/**`, `components/admin-nav.tsx`, `index.ts`, `app/admin/(panel)/sales/page.tsx` | chrome-headless-shell (simulado, escritorio y móvil) |
| 2026-12-07 | ORQUESTADOR: la ficha del pedido muestra barrio, ciudad y departamento | `orders/components/order-detail-sheet.tsx` | chrome-headless-shell (simulado) |
| 2026-12-20 | ORQUESTADOR: costo en el formulario de producto (`costPrice`), columna «Margen», avisos de `@/features/profit`; productos del panel como `AdminProduct`; Ventas con ganancia, margen, costo de lo vendido y unidades sin costo; «Margen mínimo» en Datos de la tienda; login con un solo mensaje de error | `products/**`, `sales/components/sales-page.tsx`, `settings/settings-page.tsx`, `auth/actions.ts` | `pnpm check`, Chromium (simulado) |
