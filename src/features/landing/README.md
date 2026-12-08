# landing
Portada de la marca y páginas de la marca.
- **Recibe:** fotos de portada, nombre de la marca y textos por props (los da la página desde `@/features/settings`).
- **Entrega:** `Hero` (portada a pantalla completa con «Ver productos» y «Catálogo completo»), `HeroBackdrop` (sus fotos, detrás de toda la portada; nunca dentro de algo que recorte), `BackGroundImage` (slideshow), `SectionHeading`, `AboutTeaser`, `AboutPage` (`/nosotros`), `ContactPage` (`/contacto`).
- **Cómo se prueba:** `pnpm dev -p 3100` → `/`, `/nosotros`, `/contacto`.
- **Estilos:** solo tokens del tema (`globals.css`); nada de colores fijos.
- **Dependencias:** `@/shared/ui`, `@/shared/lib/utils`. Sin paquetes propios.
