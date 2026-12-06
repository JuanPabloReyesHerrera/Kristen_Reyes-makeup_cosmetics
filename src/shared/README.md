# shared
Base técnica común (chat **DATA**). Ninguna lógica de negocio.
- `db/`: esquema Drizzle, clientes `db`/`adminDb`, mappers fila → dominio.
- `domain/types.ts`: tipos puros (sin dependencias).
- `supabase/`: clientes de Supabase para navegador, servidor y middleware.
- `ui/`: componentes shadcn. `lib/utils.ts`: `cn()`. `config/site.config.ts`: datos de la marca.
- **Cómo se prueba:** `pnpm check`; para la base, `pnpm db:generate` (sin `db:push` sin autorización).
- **Dependencias (instala solo DATA):** `drizzle-orm`, `drizzle-kit`, `postgres`, `@supabase/ssr`, `@supabase/supabase-js`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
