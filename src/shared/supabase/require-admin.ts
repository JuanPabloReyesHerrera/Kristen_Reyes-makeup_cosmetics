import { createClient } from "./server";
import { isAdminAuthRequired, isAdminEmail } from "./admin-access";

// Comprobación de admin para Server Actions y páginas del panel.
// El proxy ya redirige, pero las Server Actions se pueden llamar directo:
// cada acción que lee o escribe datos del panel llama a esto primero.
export async function requireAdmin(): Promise<void> {
  if (!isAdminAuthRequired()) return;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email = typeof data?.claims?.email === "string" ? data.claims.email : null;
  if (!isAdminEmail(email)) {
    throw new Error("No autorizado");
  }
}
