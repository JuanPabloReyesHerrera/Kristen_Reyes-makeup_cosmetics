# catalog
Mostrar y filtrar productos.
- **Recibe:** `ProductFull[]` / `Category[]` desde `CatalogRepository` (proveedores `simulated` y `supabase`).
- **Entrega:** `ProductCarousel`, `ProductGrid`, `CatalogPage` (filtros y «cargar más»), `ProductDetail` (galería, oferta, stock, «Sobre este producto», relacionados), `CategoryTiles`, `CategoriesOverview`, `SubcategoryLinks`, `productHref`/`categoryHref`, `isOnSale`, `useCatalog`, `catalogRepository`. Los precios se formatean con `useFormatPrice()` de `@/shared/lib/currency-context`.
- **Rutas que lo usan:** `/`, `/productos`, `/productos/catalogo`, `/productos/novedades`, `/productos/ofertas`, `/categoria/[slug]`, `/producto/[slug]`.
- **Cómo se prueba:** `pnpm dev -p 3100` → esas rutas, con el proveedor `simulated`.
- **Dependencias:** `@/shared/ui`, `@/shared/domain/types`, `@/shared/lib`, `lucide-react`, `next/image`.
