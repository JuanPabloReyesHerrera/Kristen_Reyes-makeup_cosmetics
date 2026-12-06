import { createClient } from "@supabase/supabase-js";

// Cliente con la secret key (salta RLS y políticas de Storage).
// Solo en el servidor (Server Actions), y siempre después de comprobar
// que quien llama es admin. Nunca importar desde un componente de cliente.
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!url || !secretKey) {
    throw new Error("Faltan NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY");
  }
  return createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export { PRODUCT_IMAGES_BUCKET } from "./storage";
