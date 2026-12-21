"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/shared/supabase/server";
import { isAdminEmail } from "@/shared/supabase/admin-access";

const SIGN_IN_FAILED = "Correo o contraseña incorrectos.";

export interface SignInState {
  error: string | null;
}

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Escribe tu correo y tu contraseña." };

  // Se comprueba antes de llamar a Supabase: un correo que no es admin
  // no llega a abrir sesión. El mensaje es el mismo en los dos casos, para no
  // revelar qué correo tiene acceso al panel.
  if (!isAdminEmail(email)) return { error: SIGN_IN_FAILED };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: SIGN_IN_FAILED };

  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
