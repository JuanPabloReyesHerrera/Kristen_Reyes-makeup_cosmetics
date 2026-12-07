# shared
Base técnica común (chat **DATA**). Ninguna lógica de negocio.
- `db/`: esquema Drizzle (**fuente de verdad** de la base), cliente `db`/`adminDb`, mappers fila → dominio.
- `domain/types.ts`: tipos puros (sin dependencias).
- `supabase/`: clientes de Supabase, `requireAdmin`, subida de imágenes al bucket `product-images` (`storage-actions.ts` firma, `upload-image.ts` sube).
- `ui/`: componentes shadcn + `ImagePicker`. `lib/`: `cn()`, `money.ts` y `currency-context.tsx` (moneda), `image-src.ts`. `config/`: `site.config.ts` (marca por defecto) y `data-provider.ts`.
- **Cambios de base:** editar `db/schema.ts` → `pnpm db:generate --name <x>` → `pnpm db:migrate` (con autorización). Nunca `db:push`.
- **Cómo se prueba:** `pnpm check`.
- **Dependencias (instala solo DATA):** `drizzle-orm`, `drizzle-kit`, `postgres`, `@supabase/ssr`, `@supabase/supabase-js`, `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`.
