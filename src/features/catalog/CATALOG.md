# CATALOG

## 1. Resumen para el proyecto
- Muestra y filtra los productos de la tienda.
- **Estado actual (2026-12-07, commit `10033fe`):** proveedores `simulated` y `supabase`. Rutas `/productos`, `/productos/catalogo`, `/productos/novedades`, `/productos/ofertas`, `/categoria/[slug]` (con foto de cabecera y subcategorías) y `/producto/[slug]` (galería, oferta, stock, «Sobre este producto» desde `details`, relacionados). `CategoryTiles` para la portada. `formatPrice` ya no existe: los precios usan `useFormatPrice()` de `@/shared/lib/currency-context` (moneda elegida en el panel). Ver `README.md`. Lo que sigue en esta sección es histórico (Tanda 1).
- **Estado (2026-12-05, Tanda 1 hecha):** `ProductCarousel` (con `useCarousel`, auto-scroll) y `ProductCard` (con `AddToCartButton`). Página `/productos/catalogo` con filtros (categoría, búsqueda, rango de precio, con debounce) y scroll infinito, sobre `CatalogRepository` con proveedor `simulated` (datos de `core/sample-products.ts`). Compila sin errores ni avisos; el render no se ha probado en navegador.
- **Cambió:** antes estaba en `features/store/`. Los tipos de dominio pasaron a `@/shared/domain/types` y el botón de compra a `cart/`.
- **Deben saber los demás:** `formatPrice` (`es-CO` / `COP`, sin decimales) sale de aquí; el admin tiene una copia propia idéntica (`admin/products/lib/format-price.ts`).

## 2. Contrato
`index.ts` exporta:
- `ProductStoryRow({ products, label, eager? })` (cliente): fila horizontal nativa con `ProductCard`, infinita solo hacia adelante, sin avance automático. El título y «Ver todo» los pone la página.
- `ProductCarousel({ products, title?, subtitle?, viewAllHref?, viewAllLabel? })`, `ProductGrid({ products, aboveFold? })` (`aboveFold`: las 4 primeras fotos cargan de inmediato), `ProductDetail`, `CategoryTiles`, `CategoriesOverview`, `SubcategoryLinks`.
- `CatalogPage({ categories, title?, subtitle?, fixedCategoryId?, onSale?, children?, emptyText?, image? })` (cliente): filtros + cuadrícula + scroll infinito.
- `useCatalog`: `filters` debe ser estable (`useMemo`).
- `catalogRepository` (proveedor según `NEXT_PUBLIC_DATA_PROVIDER`) y `createSimulatedCatalogRepository`.
- `CatalogRepository { listCategories, listProducts(filters, pagination), getProductBySlug(slug), listRelated(product, limit), getCategoryBySlug(slug) }`; `CatalogFilters { categoryId?, search?, minPrice?, maxPrice?, onSale? }`; `CatalogPagination { cursor?, limit, order?: "newest" | "popular" }` (`popular`: `popularityScore` = `(ventas + 1) ÷ (días + 7)`, en `core/popularity.ts` y en SQL); `CatalogProductsPage { items, nextCursor }`. Solo productos activos de categorías visibles; cursor opaco.
- `productHref`, `categoryHref`, `isOnSale`, `MOCK_PRODUCTS`, `MOCK_CATEGORIES`.

## 3. Independencia
Presentacional, más un repositorio detrás de un contrato. Solo `providers/supabase/` conocerá Drizzle.

## 4. Lo que necesita de otros chats y decisiones respondidas
- Necesita de DATA: `ProductFull` con `characteristics` (P1 respondida 2026-12-05: se mantienen).
- Solo se muestran productos con `isActive = true`.

## 5. Estado y pendientes
- Probado en chrome-headless-shell (simulado) y en modo `supabase` (lectura); publicado en Vercel (2026-12-07).
- Pendiente (preguntar antes): SEO (sitemap, `robots.txt`, imagen al compartir).

## 6. Instrucciones del orquestador (pendientes)
### Tanda 1 (2026-12-05) — espera a DATA (fase B)
- [x] Verifica que la tarjeta y los datos de ejemplo compilan con `characteristics` ya restaurado por DATA.
- [x] Define `CatalogRepository` en `core/` y su proveedor `providers/simulated/` con los datos de ejemplo.
- [x] Página fina `src/app/productos/catalogo/page.tsx` + `CatalogPage` en la feature: filtro por categoría, búsqueda y rango de precio (con debounce), y scroll infinito con `IntersectionObserver`, protegido contra resultados viejos. Primero presentacional, luego el hook.
- [x] **Corrige `core/format-price.ts`:** hoy usa `es-BO`/`BOB` (bolivianos). La decisión del proyecto es `es-CO` / `COP`, sin decimales, igual que `admin/products/lib/format-price.ts`. Aviso de CART y del ORQUESTADOR, 2026-12-05.
- [x] Pon `<AddToCartButton product={product} />` (de `@/features/cart`, acepta `ProductFull`) en `ui/product-card.tsx` y en la página del catálogo. Aviso de CART, 2026-12-05.
- [x] `pnpm check` sin errores en tu carpeta. Escribe el Informe.

## 7. Informe para el orquestador
**Fecha:** 2026-12-05 · **Tanda 1** · chat CATALOG (subagente).

**Qué hice**
1. **`characteristics`:** la tarjeta y los datos de ejemplo ya compilan con el tipo restaurado por DATA (sin cambios necesarios).
2. **`core/format-price.ts`:** `es-CO` / `COP`, sin decimales (igual que el admin). `formatPrice(24900)` → `$ 24.900`.
3. **`CatalogRepository`** en `core/catalog-repository.ts` y proveedor en memoria `providers/simulated/catalog-repository.ts` (`createSimulatedCatalogRepository` + instancia `simulatedCatalogRepository` con 250 ms de latencia simulada). `providers/index.ts` elige el proveedor activo (`catalogRepository`).
4. **Página `/productos/catalogo`:** ruta fina (Server Component) que pide las categorías y renderiza `CatalogPage`. En `components/catalog-page/`: `CatalogFiltersBar` (búsqueda, select de categoría con «Todas», precio mín./máx.), `ProductGrid` + `ProductGridSkeleton`, `LoadMoreSentinel` (`IntersectionObserver`, `rootMargin` 400 px, se recrea al cambiar `onVisible` para volver a disparar si sigue visible) y `CatalogPage`. Debounce de 350 ms en búsqueda y precios (`hooks/use-debounced-value.ts`); la categoría se aplica al momento.
5. **`hooks/use-catalog.ts`:** primera página al cambiar los filtros y `loadMore` con cursor. Contra resultados viejos: contador de versión (`versionRef`); las respuestas de una versión anterior se descartan. El estado guarda con qué objeto `filters` se cargó, así `isLoading` se deriva sin `setState` síncrono en el efecto. Si falla `loadMore`, el sentinel se desactiva y aparece «Reintentar».
6. **`ProductCard`:** `<AddToCartButton product={product} />` bajo el precio; nueva prop `layout?: "carousel" | "grid"` (por defecto `carousel`, sin cambios para la portada; `grid` ocupa su celda y no tiene animación escalonada). `<img>` → `next/image` con `fill` y `sizes`. Las rutas de ejemplo son relativas (`assets/...`) y fallaban fuera de `/`: `core/image-src.ts` les antepone `/`. Si la imagen no existe (`cover-04` sin extensión, `cover-05` no está en `public/`) se ve «Sin imagen» en vez del pulso infinito.
7. **`hooks/use-carousel.ts`:** aviso `exhaustive-deps` arreglado moviendo `startAutoScroll`/`stopAutoScroll` dentro del efecto; además ahora se limpia el temporizador de reanudación de 5 s (antes podía quedar vivo al desmontar).
8. **`index.ts`:** se mantienen las exportaciones y se añaden `CatalogPage`, `useCatalog`, `catalogRepository`, `createSimulatedCatalogRepository` y los tipos del contrato.

**Cómo lo probé:** `tsc --noEmit --incremental false -p .` → 0 errores en todo el proyecto. `eslint src` → 0 errores y 0 avisos en todo el proyecto (también desaparecieron los de ADMIN, que trabajaba en paralelo). Lógica del proveedor simulado con Node (transpilado con `typescript` en `.cache/tmp/cattest/`): paginación de 2 en 2 (`prod-04, prod-03` → cursor `2` → `prod-02, prod-01` → `null`), `prod-05` (inactivo) excluido, búsqueda «LABIAL» sin distinguir mayúsculas, rango 130–250, filtro por `cat-bases`, `imageSrc` y `formatPrice`.

**Qué no probé:** el render, los estilos, el select de Radix, el debounce y el scroll infinito en el navegador (solo en el Mac: `pnpm dev -p 3100` → `/productos/catalogo` y `/`). Con 4 productos activos y `limit` 12 todo cabe en una página: para ver el scroll infinito hay que bajar `limit` (p. ej. `useCatalog({ filters, limit: 2 })`) o añadir productos de ejemplo. No probé que `next/image` acepte las rutas de `/public` en runtime ni el ancho del `AddToCartButton` en el carrusel móvil (tarjeta de 1/3 de pantalla; el contenedor hace `flex-wrap`).

**Avisos para el ORQUESTADOR y otros chats**
- **Imágenes remotas:** cuando las portadas vengan de Supabase Storage, `next/image` necesitará `images.remotePatterns` en `next.config.ts` (archivo de la raíz, ORQUESTADOR). Si no, fallará; la alternativa es volver a `<img>`.
- **Proveedor Supabase:** `useCatalog` llama al repositorio desde el cliente. Para `providers/supabase/` (Drizzle, solo servidor) hará falta envolver `listProducts` en un Server Action o Route Handler y pasarlo al hook como `repository`.
- **LANDING / navigation:** el botón «VER CATÁLOGO COMPLETO» del carrusel solo hace `console.log` si no recibe `onViewMore`; la portada podría enlazar a `/productos/catalogo` (decide el ORQUESTADOR: `onViewMore` con `router.push` o cambiar el botón a `Link`). El navbar tampoco enlaza aún a la ruta.
- **`fadeInUp`** está definido en el `<style jsx>` del carrusel (styled-jsx puede renombrar los keyframes); no se tocó.
- Quedaron archivos de prueba en `.cache/tmp/cattest/` (la VM no puede borrar; `.cache/` no va a Git).

**Preguntas de producto para Juan Pablo**
- **Q1 Precios de ejemplo:** con COP, los precios de los datos de ejemplo se ven como `$ 249`, `$ 155`… (venían de bolivianos). ¿Los paso a valores realistas en pesos (p. ej. 24.900)?
- **Q2 Categorías padre/hijo:** el tipo `Category` no tiene `parentId`; los productos cuelgan de subcategorías (Bases, Labiales, Paletas) y elegir «Rostro», «Labios» u «Ojos» devuelve vacío. ¿Quieres jerarquía (añadir `parentId` es cosa de DATA) o mostrar solo las categorías que tienen productos?
- **Q3 Textos y orden:** título «Catálogo», subtítulo «Todos los productos», orden «más nuevos primero», 12 productos por tanda. ¿Te sirven, o prefieres otro orden (más vendidos, precio) y un selector de orden?
- **Q4 Botón en el carrusel:** el carrusel de la portada ahora también tiene el selector de cantidad + «Agregar». ¿Lo quieres ahí o solo en el catálogo?



## 8. Registro de cambios
| Fecha | Cambio | Archivos | Cómo se probó |
|---|---|---|---|
| 2026-12-05 | CATALOG: `formatPrice` a `es-CO`/`COP` sin decimales | `core/format-price.ts` | `tsc`/`eslint` limpios; Node: `24900` → `$ 24.900` |
| 2026-12-05 | CATALOG: contrato `CatalogRepository` + proveedor `simulated` | `core/catalog-repository.ts`, `providers/index.ts`, `providers/simulated/catalog-repository.ts` | Node: paginación, `isActive`, búsqueda, precio, categoría |
| 2026-12-05 | CATALOG: página `/productos/catalogo` (filtros con debounce, cuadrícula, scroll infinito con versión contra resultados viejos) | `components/catalog-page/*`, `hooks/use-catalog.ts`, `hooks/use-debounced-value.ts`, `src/app/productos/catalogo/page.tsx` | `tsc`/`eslint` limpios; render no probado |
| 2026-12-05 | CATALOG: `ProductCard` con `AddToCartButton`, prop `layout`, `next/image`, rutas normalizadas y estado «Sin imagen» | `components/ui/product-card.tsx`, `core/image-src.ts` | `tsc`/`eslint` limpios; render no probado |
| 2026-12-05 | CATALOG: `use-carousel` sin aviso `exhaustive-deps`; limpia el temporizador de reanudación | `hooks/use-carousel.ts` | `eslint` limpio |
| 2026-12-05 | CATALOG: nuevas exportaciones en `index.ts` (se mantienen las anteriores) | `index.ts` | `tsc` limpio |
| 2026-12-05 | ORQUESTADOR: movido desde `store/`; importa tipos de `@/shared/domain/types`; creado `index.ts` | `catalog/**` | `tsc --noEmit`: sin errores de rutas; quedan los de `characteristics` |
| 2026-12-05 | ORQUESTADOR (Tanda 2): proveedor `supabase` (`providers/supabase/`, Server Actions con `db`; solo productos activos de categorías visibles), filtro por principal incluye subcategorías (también en el simulado), selector con jerarquía; `providers/index.ts` elige por `NEXT_PUBLIC_DATA_PROVIDER`. La portada lee `catalogRepository` en vez de `MOCK_PRODUCTS` | `catalog/providers/**`, `catalog-filters.tsx`, `app/page.tsx`, `app/productos/catalogo/page.tsx` | `next build`, chrome-headless-shell (simulado) |
| 2026-12-06 | ORQUESTADOR: páginas de producto, categoría, categorías, novedades y ofertas; precio con oferta (−%); moneda por contexto (borrado `formatPrice`) | `components/**`, `core/**`, `app/(store)/**` | chrome-headless-shell (simulado) + modo `supabase` solo lectura |
| 2026-12-06 | ORQUESTADOR: «Sobre este producto» (`details`), `CategoryTiles`, cabecera con foto en `CatalogPage`, `ProductCarousel` con título y «Ver todo» (enlace), tarjetas con tokens del tema; `imageSrc` movido a `@/shared/lib` | `product-detail.tsx`, `categories/category-tiles.tsx`, `catalog-page.tsx`, `product-carousel.tsx`, `ui/product-card.tsx`, `core/image-src.ts` | chrome-headless-shell (simulado), `next build` |
| 2026-12-07 | ORQUESTADOR: `aboveFold`/`eager` para las primeras fotos (LCP); datos de ejemplo sin fotos; tarjeta «Sin imagen» si no hay foto | `catalog-page/product-grid.tsx`, `ui/product-card.tsx`, `core/sample-products.ts` | chrome-headless-shell con `next build` |
| 2026-12-26 | ORQUESTADOR: orden `bestSelling`, `ProductStoryRow` + `StoryCard` (fila infinita con arrastre e impulso), página `/productos/mas-vendidos` | `core/catalog-repository.ts`, `providers/**`, `components/story-row/**`, `index.ts`, `app/(store)/productos/mas-vendidos/` | `pnpm check`, `next build`, Chromium simulado (escritorio e iPhone 13) |
| 2026-12-26 | ORQUESTADOR: orden `popular` en vez de `bestSelling` (puntaje tipo Hacker News, `core/popularity.ts`); `ProductStoryRow` rehecha con desplazamiento nativo y `ProductCard` (sin avance automático, infinita solo hacia adelante); `StoryCard` eliminada | `core/**`, `providers/**`, `components/story-row/**` | `pnpm check`, `next build`, SQL en Postgres local, Chromium simulado (escritorio e iPhone 13) |
| 2026-12-26 | ORQUESTADOR: la ficha usa `AddToCartButton buyNow` («Agregar al carrito» + «Comprar ahora»); las tarjetas siguen con «Agregar» | `components/product-detail/product-detail.tsx` | Chromium simulado (escritorio e iPhone 13) |
