/**
 * Prueba de la conexión a la base (2026-12-26): transacciones y consultas a la vez.
 * Usa el mismo `db` que la tienda (`src/shared/db/client.ts`).
 *
 * Solo lee y usa una tabla temporal dentro de transacciones: no toca las tablas de la tienda.
 * Las transacciones de escritura terminan en ROLLBACK.
 *
 *   pnpm exec jiti scripts/probar-transacciones.ts
 *
 * Lee DATABASE_URL de `.env.local` (la del pooler, puerto 6543, como en Vercel).
 */
import { existsSync } from "node:fs";
import { sql } from "drizzle-orm";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL");

const LIMIT_MS = 30_000;

class Rollback extends Error {}

async function main() {
  const { db } = await import("../src/shared/db/client");

  // Una transacción de escritura que se revierte: crea una tabla temporal, inserta y lee.
  const writeAndRollback = async (n: number) => {
    try {
      await db.transaction(async (tx) => {
        await tx.execute(sql.raw(`create temp table prueba_tx_${n} (v int) on commit drop`));
        await tx.execute(sql.raw(`insert into prueba_tx_${n} values (${n})`));
        const rows = await tx.execute(sql.raw(`select v from prueba_tx_${n}`));
        if (Number((rows as unknown as { v: number }[])[0]?.v) !== n) throw new Error("lectura incorrecta");
        throw new Rollback();
      });
    } catch (e) {
      if (!(e instanceof Rollback)) throw e;
    }
  };
  // Una transacción que confirma (solo lee).
  const readCommit = () => db.transaction(async (tx) => tx.execute(sql`select 1 as uno`));
  const plain = () => db.execute(sql`select pg_sleep(0.05)`);

  const cases: [string, () => Promise<unknown>][] = [
    ["1 transacción con ROLLBACK", () => writeAndRollback(0)],
    ["1 transacción con COMMIT", readCommit],
    ["40 consultas a la vez", () => Promise.all(Array.from({ length: 40 }, plain))],
    [
      "10 transacciones + 40 consultas a la vez",
      () =>
        Promise.all([
          ...Array.from({ length: 10 }, (_, i) => (i % 2 ? readCommit() : writeAndRollback(i + 1))),
          ...Array.from({ length: 40 }, plain),
        ]),
    ],
  ];

  let failed = 0;
  for (const [name, run] of cases) {
    const started = Date.now();
    let timer: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        run(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error(`colgado (más de ${LIMIT_MS / 1000} s)`)), LIMIT_MS);
        }),
      ]);
      console.log(`OK    ${name} (${Date.now() - started} ms)`);
    } catch (e) {
      failed++;
      console.log(`FALLA ${name}: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      clearTimeout(timer);
    }
  }
  console.log(failed ? `\n${failed} caso(s) fallaron.` : "\nTodo bien.");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
