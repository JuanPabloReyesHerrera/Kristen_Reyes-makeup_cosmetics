import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// ── Cliente estándar (para queries normales) ──────────────────
// Usa la "Transaction pooler" URL de Supabase (puerto 6543)
// prepare: false es obligatorio con el connection pooler de Supabase
const client = postgres(process.env.DATABASE_URL!, {
  prepare: false,
});

export const db = drizzle(client, { schema });

// ── Cliente admin ─────────────────────────────────────────────
// Es el mismo cliente: las dos conexiones entran con el usuario `postgres`,
// que no está sujeto a RLS. Se mantiene el nombre para marcar en el código
// las escrituras del panel (siempre detrás de requireAdmin()).
// Antes conectaba por DATABASE_URL_DIRECT: la conexión directa de Supabase
// es solo IPv6 y no funciona en Vercel. DATABASE_URL_DIRECT queda solo
// para drizzle-kit (push / migrate / studio).
export const adminDb = db;
