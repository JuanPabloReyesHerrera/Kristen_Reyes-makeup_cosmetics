# Kristen Makeup & Cosmetics — Esqueleto del repo

```
kristen-makeupandcosmetics/
  CLAUDE.md                    chat ORQUESTADOR (instrucciones generales y estado)
  README.md                    (desactualizado: lo corrige el ORQUESTADOR en la Tanda 1)
  docs/                        PROYECTO_KRISTEN.md, ESQUELETO_KRISTEN.md, MODULOS_PRINCIPALES_KRISTEN.md
  .cache/                      cachés, temporales, navegador headless (no va a Git)
  .claude/settings.local.json  permisos mínimos (no va a Git)
  .vscode/tasks.json           abre los chats y el servidor
  public/assets/               imágenes de la marca y de productos
  drizzle.config.ts            esquema en src/shared/db/schema.ts, migraciones en drizzle/migrations
  src/
    app/                       rutas finas (page.tsx, layout.tsx, admin/, admin/products/)
    features/
      landing/                 chat LANDING · hero, slideshow
      navigation/              (chat LANDING) · navbar, footer
      catalog/                 chat CATALOG · carrusel, tarjeta, futura página del catálogo
      cart/                    chat CART · botón, store, drawer, pedido WhatsApp
      admin/                   chat ADMIN · products/ (CRUD)
    shared/                    chat DATA
      db/                      schema.ts, client.ts (db y adminDb), mappers.ts
      domain/types.ts          tipos puros de dominio
      supabase/                clientes de navegador, servidor y middleware
      ui/                      componentes shadcn
      lib/utils.ts             cn()
      config/site.config.ts    datos de la marca (nombre, logos, redes)
```

Cada feature tiene `index.ts` (su API pública), `README.md` y, si es un chat, `CLAUDE.md` + `<NOMBRE>.md`.
Estructura interna recomendada para una feature: `components/`, `hooks/`, `core/` (tipos locales y lógica pura), `providers/simulated/` y `providers/supabase/`.
