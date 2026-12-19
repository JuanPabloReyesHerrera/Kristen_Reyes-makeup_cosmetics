# Kristen Makeup & Cosmetics — Panorama del proyecto

> Lo mantiene el ORQUESTADOR. Consolida los resúmenes de cada `<NOMBRE>.md`. Última actualización: 2026-12-07.

## Qué es
Tienda online de la marca personal de **Kristen Reyes**, maquilladora y vendedora de productos de belleza. Tiene una landing, un catálogo y un carrito. El pedido se envía a Kristen por WhatsApp y ella coordina pago y entrega; la plataforma no cobra. Kristen administra sus productos desde un panel propio.

## Estado por módulo (2026-12-07, después de `eddedb6`)
| Módulo | Chat | Hecho | Falta |
|---|---|---|---|
| landing + navigation | LANDING | Portada a pantalla completa (Novedades, hero con fotos quietas, Categorías, Ofertas, «Sobre mí»), `/nosotros`, `/contacto`, menú con categorías de la base, footer, nombre y logos desde el panel | Textos reales, páginas legales |
| catalog | CATALOG | Catálogo con filtros, `/productos`, novedades, ofertas, `/categoria/[slug]`, `/producto/[slug]` con «Sobre este producto»; proveedores `simulated` y `supabase` | SEO (sitemap, `robots.txt`, imagen al compartir) |
| cart | CART | Carrito persistente → `/pedido` (datos de entrega + resumen) → pedido *Pendiente* con número → WhatsApp | — (pedidos probados en producción por Juan Pablo) |
| orders | (ORQUESTADOR) | `createOrder` (precios desde la base, anti-spam), `listOrders`, `updateOrderStatus`, `getSalesSummary`; stock al confirmar (trigger) | — |
| admin | ADMIN | Login, resumen, pedidos, ventas por periodo, productos, categorías con foto, datos de la tienda (marca, WhatsApp, redes sociales, moneda, portada, «Sobre mí») | Probar Ventas contra la base real; costo y ganancia (si se pide) |
| recommendations | (ORQUESTADOR) | «Productos que te pueden interesar» del carrito: `getRecommendations` (comprados juntos, categoría, más vendidos) | — |
| settings | (ORQUESTADOR) | `store_settings`: marca, WhatsApp, redes sociales, moneda, portada, «Sobre mí»; `getStoreSettings`/`getStoreBrand`; reglas para logos e ícono | — |
| shared | DATA | Drizzle como fuente de verdad: producción en `0010` con 0 diferencias; RLS activado sin políticas; tokens de tema | Selector de temas (si se pide) |

**Siguiente:** publicar `743a499` (Ventas y reglas de logos) y revisar Ventas con datos reales; poner nombre, WhatsApp y logos definitivos. Pendientes de producto: costo y ganancia, páginas legales, SEO, selector de temas.

## Estado por módulo (cierre de la Tanda 1, 2026-12-05, histórico)
| Módulo | Chat | Hecho | Falta |
|---|---|---|---|
| landing + navigation | LANDING | Hero, slideshow, navbar; metadata «Kristen Reyes», `lang="es"`, erratas de `site.config` corregidas, lint limpio | Footer, decidir qué pasa con los enlaces a páginas que no existen, textos reales, botón del carrito en móvil |
| catalog | CATALOG | `/productos/catalogo` con filtros (categoría, búsqueda, precio) y scroll infinito; `CatalogRepository` simulado; precios en COP; tarjeta con «Agregar» | Proveedor de Supabase, jerarquía de categorías, precios de ejemplo realistas |
| cart | CART | `useCart` (Zustand + persist), drawer, `AddToCartButton`, mensaje y enlace de WhatsApp (`NEXT_PUBLIC_ORDER_WHATSAPP`) | Probar en el Mac, decidir si se refrescan los precios |
| admin | ADMIN | CRUD de productos detrás de `ProductsRepository` simulado; las características se guardan; lint limpio | Proveedor de Supabase (Server Actions + `adminDb`), autenticación, dashboard, pedidos y categorías |
| shared | DATA | Componentes shadcn completos, tipos con `characteristics`, mappers activos, columna `marca` en el esquema, scripts `db:*`, `.env.example` | Aplicar el esquema en Supabase (con autorización), `parentId` en categorías si se decide |

## Verificación del 2026-12-05 (ORQUESTADOR, cierre de la Tanda 1)
- **TypeScript:** `tsc --noEmit` da 0 errores en todo el proyecto.
- **ESLint:** `eslint src` da 0 errores y 0 avisos.
- **Lógica:** los subagentes probaron con Node la lógica pura y los proveedores simulados (carrito, mensaje de WhatsApp, repositorios de catálogo y admin).
- **Sin probar:** `pnpm dev`, `next build` y todo el render (la VM Linux no tiene los binarios nativos de macOS). Lo prueba Juan Pablo en su Mac.
