import { dataProvider } from "@/shared/config/data-provider";

// Quién puede entrar a /admin: los emails de ADMIN_EMAILS (separados por coma).
// Solo se lee en el servidor (proxy, Server Actions).

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

// Con datos simulados y fuera de producción, /admin queda abierto para poder
// maquetar sin Supabase. Con datos reales o en producción, siempre pide login.
export function isAdminAuthRequired(): boolean {
  return dataProvider === "supabase" || process.env.NODE_ENV === "production";
}
