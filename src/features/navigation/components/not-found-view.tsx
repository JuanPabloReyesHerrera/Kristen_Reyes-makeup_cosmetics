import Link from "next/link";
import { Button } from "@/shared/ui/button";

/** Página 404 de la tienda: dirección que no existe, producto oculto o política sin publicar. */
export function NotFoundView() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <p className="text-sm font-light uppercase tracking-widest text-muted-foreground">Error 404</p>
      <h1 className="font-heading text-4xl font-light tracking-wide md:text-5xl">Esta página no existe</h1>
      <p className="text-muted-foreground">
        Puede que el producto ya no esté disponible o que el enlace tenga un error.
      </p>
      <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
        <Button asChild size="lg" className="tracking-widest uppercase">
          <Link href="/productos/catalogo">Ver catálogo</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="tracking-widest uppercase">
          <Link href="/">Ir al inicio</Link>
        </Button>
      </div>
    </main>
  );
}
