# Kristen Makeup & Cosmetics — Panorama del proyecto

> Lo mantiene el ORQUESTADOR. Consolida los resúmenes de cada `<NOMBRE>.md`. Última actualización: 2026-12-05.

## Qué es
Tienda online de la marca personal de **Kristen Reyes**, maquilladora y vendedora de productos de belleza. Tiene una landing, un catálogo y un carrito. El pedido se envía a Kristen por WhatsApp y ella coordina pago y entrega; la plataforma no cobra. Kristen administra sus productos desde un panel propio.

## Estado por módulo (cierre de la Tanda 1, 2026-12-05)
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
