# admin
Panel de administración de Kristen (`/admin`, con su propio layout: barra lateral en escritorio y pestañas en móvil).
- **Recibe:** productos y categorías (`ProductsRepository`, `CategoriesRepository`, proveedores `simulated` y `supabase`), pedidos (`@/features/orders`) y datos de la tienda (`@/features/settings`).
- **Entrega** por `index.ts`: `DashboardPage` (resumen + aviso de pedidos pendientes), `ProductsPage`, `OrdersPage`, `SalesPage` (resumen de ventas por periodo), `CategoriesPage`, `SettingsPage`, `AdminShell` (recibe `storeName`), `LoginForm`, `isAdminAuthRequired`.
- **Rutas:** `/admin` (resumen), `/admin/orders`, `/admin/sales`, `/admin/products`, `/admin/categories`, `/admin/settings`, `/admin/login`.
- **Seguridad:** login con Supabase Auth (email + contraseña, lista `ADMIN_EMAILS`); `requireAdmin()` en cada acción. Con `simulated` fuera de producción, el panel queda abierto para maquetar.
- **Cómo se prueba:** `pnpm dev -p 3100` → `/admin` con el proveedor `simulated`.
- **Dependencias:** `@/shared/ui`, `@/shared/domain/types`, `@/shared/supabase`, `lucide-react`.
