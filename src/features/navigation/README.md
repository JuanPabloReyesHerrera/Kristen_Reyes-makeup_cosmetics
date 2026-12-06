# navigation
Navbar (escritorio y móvil) y, más adelante, el footer de todas las páginas. Lo mantiene el chat **LANDING** (ver `../landing/LANDING.md`).
- **Recibe:** `navConfig` (`core/types.ts`) y `siteConfig`.
- **Entrega:** `Navbar` por `index.ts`.
- **Cómo se prueba:** `pnpm dev -p 3100`, en escritorio y en ancho móvil.
- **Dependencias:** `@/shared/ui` (navigation-menu, sheet, collapsible, button), `@/features/cart` (botón), `lucide-react`, `next-themes`.
