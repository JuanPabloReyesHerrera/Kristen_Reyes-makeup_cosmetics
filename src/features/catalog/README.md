# catalog
Mostrar y filtrar productos.
- **Recibe:** `ProductFull[]` / `Category[]` (desde `CatalogRepository`).
- **Entrega:** `ProductCarousel`, `formatPrice`, datos de ejemplo; más adelante `CatalogPage`.
- **Cómo se prueba:** `pnpm dev -p 3100` → `/` (carrusel) y `/productos/catalogo` (cuando exista), con el proveedor `simulated`.
- **Dependencias:** `@/shared/ui`, `@/shared/domain/types`, `lucide-react`, `next/image`.
