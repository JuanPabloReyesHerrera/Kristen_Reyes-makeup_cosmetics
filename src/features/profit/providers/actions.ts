"use server";

import { eq } from "drizzle-orm";
import { db } from "@/shared/db/client";
import { storeSettings } from "@/shared/db/schema";
import { dataProvider } from "@/shared/config/data-provider";
import { requireAdmin } from "@/shared/supabase/require-admin";
import { DEFAULT_MIN_MARGIN_PERCENT, validateMinMargin } from "../core/margin";

// Margen mínimo (store_settings.min_margin_percent). A diferencia del resto de los datos de la
// tienda, leerlo exige admin: es información del negocio que la tienda pública no necesita.
// simulated = en memoria del proceso.

let simulated = DEFAULT_MIN_MARGIN_PERCENT;
const SETTINGS_ID = "main";

export async function getMinMarginAction(): Promise<number> {
  await requireAdmin();
  if (dataProvider === "simulated") return simulated;
  const [row] = await db
    .select({ value: storeSettings.minMarginPercent })
    .from(storeSettings)
    .where(eq(storeSettings.id, SETTINGS_ID));
  return row?.value ?? DEFAULT_MIN_MARGIN_PERCENT;
}

export async function saveMinMarginAction(value: number): Promise<number> {
  await requireAdmin();
  const error = validateMinMargin(value);
  if (error) throw new Error(error);
  if (dataProvider === "simulated") {
    simulated = value;
    return value;
  }
  await db
    .insert(storeSettings)
    .values({ id: SETTINGS_ID, minMarginPercent: value })
    .onConflictDoUpdate({ target: storeSettings.id, set: { minMarginPercent: value } });
  return value;
}
