# admin
Panel de administración de Kristen.
- **Recibe:** productos y categorías desde `ProductsRepository`.
- **Entrega:** `ProductsPage` por `index.ts` (ruta `/admin/products`).
- **Cómo se prueba:** `pnpm dev -p 3100` → `/admin/products` con el proveedor `simulated`.
- **Dependencias:** `@/shared/ui` (button, input, textarea, switch, select, sheet, badge, table, alert-dialog, label), `@/shared/domain/types`, `lucide-react`.
