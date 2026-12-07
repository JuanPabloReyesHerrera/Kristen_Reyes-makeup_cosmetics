# Kristen Makeup & Cosmetics — Esqueleto del repo

```
kristen-makeupandcosmetics/
  CLAUDE.md                    chat ORQUESTADOR (instrucciones generales y estado)
  README.md                    instalación, comandos y flujo de la base
  docs/                        PROYECTO_KRISTEN.md, ESQUELETO_KRISTEN.md, MODULOS_PRINCIPALES_KRISTEN.md, AUDITORIA-BASE.md
  .cache/                      cachés, temporales, navegador headless (no va a Git)
  .claude/settings.local.json  permisos mínimos (no va a Git)
  .vscode/tasks.json           abre los chats y el servidor
  public/                      favicon.ico y assets/ (logos, fotos de portada y productos por defecto)
  drizzle.config.ts            esquema en src/shared/db/schema.ts, migraciones en drizzle/migrations
  drizzle/migrations/          fuente de verdad de la base (0000–0007); drizzle/manual/ es solo historial
  src/
    proxy.ts                   protege /admin/* (Next 16)
    app/                       rutas finas: (store)/ (tienda: portada, productos, categoria, producto, pedido, nosotros, contacto)
                               y admin/ ((panel)/: resumen, orders, sales, products, categories, settings; login/)
    features/
      landing/                 chat LANDING · hero, secciones de portada, nosotros, contacto
      navigation/              (chat LANDING) · navbar, footer
      catalog/                 chat CATALOG · catálogo, categorías, producto, carrusel, tarjeta
      cart/                    chat CART · carrito, drawer, /pedido (checkout)
      orders/                  (ORQUESTADOR) · crear y gestionar pedidos, anti-spam
      settings/                (ORQUESTADOR) · datos de la tienda y marca
      admin/                   chat ADMIN · dashboard/, orders/, sales/, products/, categories/, settings/, auth/
    shared/                    chat DATA
      db/                      schema.ts, client.ts (db y adminDb), mappers.ts
      domain/types.ts          tipos puros de dominio
      supabase/                clientes, requireAdmin, subida a Storage
      ui/                      componentes shadcn + ImagePicker
      lib/                     cn(), moneda (money.ts, currency-context.tsx), image-src.ts
      config/                  site.config.ts (marca por defecto, redes), data-provider.ts
```

Cada feature tiene `index.ts` (su API pública), `README.md` y, si es un chat, `CLAUDE.md` + `<NOMBRE>.md`.
Estructura interna recomendada para una feature: `components/`, `hooks/`, `core/` (tipos locales y lógica pura), `providers/simulated/` y `providers/supabase/`.
