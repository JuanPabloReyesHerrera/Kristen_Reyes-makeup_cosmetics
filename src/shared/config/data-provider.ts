// Qué proveedor de datos usan las features: "simulated" (datos de ejemplo en
// memoria) o "supabase" (base real). Se elige con NEXT_PUBLIC_DATA_PROVIDER.
// Por defecto "simulated", para poder trabajar sin base.
export type DataProvider = "simulated" | "supabase";

export const dataProvider: DataProvider =
  process.env.NEXT_PUBLIC_DATA_PROVIDER === "supabase" ? "supabase" : "simulated";
