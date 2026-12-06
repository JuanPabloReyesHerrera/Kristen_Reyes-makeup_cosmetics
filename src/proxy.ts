import { NextResponse, type NextRequest } from "next/server";
import { isAdminAuthRequired } from "@/shared/supabase/admin-access";
import { updateSession } from "@/shared/supabase/middleware";

export async function proxy(request: NextRequest) {
  // Modo simulado en desarrollo: /admin abierto y sin tocar Supabase.
  if (!isAdminAuthRequired()) return NextResponse.next();
  return updateSession(request);
}

// Solo el panel: la tienda pública no pasa por aquí.
export const config = {
  matcher: ["/admin/:path*"],
};
