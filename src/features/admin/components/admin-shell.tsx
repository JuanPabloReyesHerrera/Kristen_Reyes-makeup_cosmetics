import Link from "next/link";
import type { ReactNode } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { signOut } from "../auth/actions";
import { AdminNav } from "./admin-nav";

interface AdminShellProps {
  children: ReactNode;
  /** Muestra «Cerrar sesión» (no aplica en modo simulado sin login). */
  showSignOut: boolean;
  /** Nombre de la empresa (Datos de la tienda). */
  storeName: string;
}

const Brand = ({ name }: { name: string }) => (
  <Link href="/admin" className="block">
    <span className="block font-heading text-xl font-semibold leading-tight">{name}</span>
    <span className="block text-xs uppercase tracking-widest text-muted-foreground">Panel</span>
  </Link>
);

const Footer = ({ showSignOut }: { showSignOut: boolean }) => (
  <div className="flex flex-col gap-1">
    <Button variant="ghost" size="sm" className="justify-start" asChild>
      <Link href="/" target="_blank">
        <ExternalLink className="mr-2 h-4 w-4" />
        Ver tienda
      </Link>
    </Button>
    {showSignOut && (
      <form action={signOut}>
        <Button type="submit" variant="ghost" size="sm" className="w-full justify-start">
          <LogOut className="mr-2 h-4 w-4" />
          Cerrar sesión
        </Button>
      </form>
    )}
  </div>
);

// Layout del panel: barra lateral en escritorio, barra superior con pestañas en móvil.
export function AdminShell({ children, showSignOut, storeName }: AdminShellProps) {
  return (
    <div className="flex min-h-dvh flex-1 bg-muted/30">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col justify-between border-r border-border bg-background p-4 md:flex">
        <div className="space-y-8">
          <Brand name={storeName} />
          <AdminNav variant="sidebar" />
        </div>
        <Footer showSignOut={showSignOut} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-border bg-background md:hidden">
          <div className="flex items-center justify-between px-4 py-3">
            <Brand name={storeName} />
            {showSignOut && (
              <form action={signOut}>
                <Button type="submit" variant="ghost" size="icon" aria-label="Cerrar sesión">
                  <LogOut className="h-4 w-4" />
                </Button>
              </form>
            )}
          </div>
          <AdminNav variant="tabs" />
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
