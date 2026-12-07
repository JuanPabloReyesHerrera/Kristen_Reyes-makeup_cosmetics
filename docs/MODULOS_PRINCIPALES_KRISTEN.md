# Kristen Makeup & Cosmetics — Módulos principales y chats

## Convención
- Cada módulo con trabajo activo tiene un **chat principal** con nombre en MAYÚSCULAS. Es una sesión de Claude Code abierta desde la carpeta del módulo: `claude -n <NOMBRE>` la primera vez y `claude --resume <NOMBRE>` después. También se abre con las tareas de VS Code (Cmd+Shift+P → «Tasks: Run Task»).
- Archivos del chat: `CLAUDE.md` (reglas de la sesión, importa `@<NOMBRE>.md`), `<NOMBRE>.md` (contexto, instrucciones del orquestador, informe y registro de cambios) y `README.md` (recibe, entrega, cómo se prueba, dependencias).
- Copias en el Project de claude.ai: `claude/<NOMBRE>.md`. **El repo es la fuente de verdad**: si cambias un `.md` en Claude Code, sube la copia al Project.
- Renombrar la carpeta de un chat obliga a crear la sesión de nuevo (Claude Code guarda las sesiones por carpeta). El contexto se recupera de su `.md`.

## Registro de chats
| Chat | Carpeta | Creado | Notas |
|---|---|---|---|
| ORQUESTADOR | raíz | 2026-12-05 | Coordina y no escribe código de módulos |
| LANDING | `src/features/landing/` | 2026-12-05 | También es dueño de `src/features/navigation/` |
| CATALOG | `src/features/catalog/` | 2026-12-05 | Antes `features/store/` |
| CART | `src/features/cart/` | 2026-12-05 | Separado de CATALOG por decisión de Juan Pablo |
| ADMIN | `src/features/admin/` | 2026-12-05 | — |
| DATA | `src/shared/` | 2026-12-05 | Base técnica: base de datos, tipos, UI, config |

Módulos sin chat propio (los mantiene el ORQUESTADOR): `src/features/orders/` (pedidos, 2026-12-06) y `src/features/settings/` (datos de la tienda, 2026-12-06). Cada uno tiene su `README.md`.

## Equivalencia de nombres (2026-12-05)
`features/home` → `features/landing` · `features/layout` → `features/navigation` · `features/store` → `features/catalog` (+ `buy-botton` → `features/cart`) · `features/store/core/types.ts` → `shared/domain/types.ts` · `features/store/core/store.maper.ts` → `shared/db/mappers.ts` · `db/db.index.ts` → `shared/db/client.ts` · `db/schema.ts` → `shared/db/schema.ts` · `lib/supabase/` → `shared/supabase/` · `components/ui/` → `shared/ui/` · `components/shared/background-image` → `features/landing/components/` · `lib/utils` → `shared/lib/utils` · `lib/site.config` → `shared/config/site.config`.
