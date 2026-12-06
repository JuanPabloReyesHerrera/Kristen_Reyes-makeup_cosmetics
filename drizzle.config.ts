import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit no lee .env.local por sí solo (Next sí). Lo cargamos con Node
// (process.loadEnvFile, Node >= 20.12) si existe; no pisa variables ya definidas.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

export default defineConfig({
  schema: "./src/shared/db/schema.ts",
  out: "./drizzle/migrations",
  dialect: "postgresql",
  dbCredentials: {
    // Migraciones y push: "Direct connection" (puerto 5432).
    // Si no está, usa la "Transaction pooler" URL (puerto 6543).
    url: (process.env.DATABASE_URL_DIRECT ?? process.env.DATABASE_URL)!,
  },
});
