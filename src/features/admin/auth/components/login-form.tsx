"use client";

import { useActionState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { signIn, type SignInState } from "../actions";

const NOT_AUTHORIZED = "Tu cuenta no tiene acceso al panel.";

interface LoginFormProps {
  /** Error que llega por la URL (?error=no-autorizado) desde el proxy. */
  initialError?: string | null;
}

export function LoginForm({ initialError = null }: LoginFormProps) {
  const [state, action, pending] = useActionState<SignInState, FormData>(signIn, {
    error: initialError === "no-autorizado" ? NOT_AUTHORIZED : null,
  });

  return (
    <form action={action} className="w-full max-w-sm space-y-5">
      <div className="space-y-1 text-center">
        <h1 className="font-heading text-2xl font-semibold">Panel de Kristen</h1>
        <p className="text-sm text-muted-foreground">Entra con tu correo y contraseña.</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="login-email">Correo</Label>
        <Input id="login-email" name="email" type="email" autoComplete="email" required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="login-password">Contraseña</Label>
        <Input
          id="login-password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Entrando…" : "Entrar"}
      </Button>
    </form>
  );
}
