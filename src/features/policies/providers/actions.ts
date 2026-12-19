"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/shared/db/client";
import { storePolicies } from "@/shared/db/schema";
import { dataProvider } from "@/shared/config/data-provider";
import { requireAdmin } from "@/shared/supabase/require-admin";
import { PRODUCT_IMAGES_BUCKET } from "@/shared/supabase/storage";
import type { StorePolicies } from "@/shared/domain/types";
import { cleanPolicies, EMPTY_POLICIES, pickPolicies, validatePolicies, type PublishedPolicies } from "../core/policies";

// Políticas de la tienda. simulated = en memoria (se pierde al reiniciar `pnpm dev`);
// supabase = tabla store_policies (fila 'main'). Leer es público; guardar exige admin.

const POLICIES_ID = "main";
let simulated: PublishedPolicies = { ...EMPTY_POLICIES, updatedAt: null };

export async function getPoliciesAction(): Promise<PublishedPolicies> {
  if (dataProvider === "simulated") return { ...simulated };
  const [row] = await db.select().from(storePolicies).where(eq(storePolicies.id, POLICIES_ID));
  if (!row) return { ...EMPTY_POLICIES, updatedAt: null };
  return { ...pickPolicies(row), updatedAt: row.updatedAt.toISOString() };
}

export async function savePoliciesAction(input: StorePolicies): Promise<PublishedPolicies> {
  await requireAdmin();
  const error = validatePolicies(input);
  if (error) throw new Error(error);
  const clean = cleanPolicies(input);
  // El QR solo puede venir de nuestro bucket (o de una foto local en modo simulado).
  if (clean.paymentQr && !isAllowedQr(clean.paymentQr)) throw new Error("Sube el QR desde este formulario");

  let saved: PublishedPolicies;
  if (dataProvider === "simulated") {
    saved = simulated = { ...clean, updatedAt: new Date().toISOString() };
  } else {
    const [row] = await db
      .insert(storePolicies)
      .values({ id: POLICIES_ID, ...clean })
      .onConflictDoUpdate({ target: storePolicies.id, set: { ...clean, updatedAt: new Date() } })
      .returning({ updatedAt: storePolicies.updatedAt });
    saved = { ...clean, updatedAt: row.updatedAt.toISOString() };
  }
  // El pie de todas las páginas enlaza las políticas publicadas.
  revalidatePath("/", "layout");
  return saved;
}

function isAllowedQr(url: string): boolean {
  if (dataProvider === "simulated") return url.startsWith("data:image/");
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/+$/, "");
  return url.startsWith(`${base}/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/payments/`);
}
