# navigation
Navbar (escritorio y móvil) y footer de todas las páginas de la tienda. Lo mantiene el chat **LANDING** (ver `../landing/LANDING.md`).
- **Recibe:** `categories` (principales, para el desplegable «Categorías»), `brand` (nombre y logos claro/oscuro de `getStoreBrand()`), y en el footer `whatsapp`, `name` y `socials` (redes de `store_settings`).
- **Entrega:** `Navbar`, `Footer`, tipo `NavSubLink` por `index.ts`. Los usa `app/(store)/layout.tsx`.
- **Cómo se prueba:** `pnpm dev -p 3100`, en escritorio y en ancho móvil, en modo claro y oscuro.
- **Dependencias:** `@/shared/ui` (navigation-menu, sheet, collapsible, button), `@/features/cart` (botón), `lucide-react`, `next-themes`.
