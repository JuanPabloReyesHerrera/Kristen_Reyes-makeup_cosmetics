import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { BackGroundImage } from "./background-image";

interface HeroBackdropProps {
  /** Fotos de fondo (las elige Kristen en «Datos de la tienda»). */
  images: string[];
  name: string;
  /** Solo si el hero es lo primero de la página: precarga la foto. */
  priority?: boolean;
}

/**
 * Fotos del hero, quietas bajo el menú y detrás de toda la página. Va dentro de un <main>
 * `relative isolate`; las demás secciones la tapan con bg-background y el hero la deja ver.
 *
 * No la metas en un contenedor que recorte (overflow-clip/hidden, clip-path): Safari achica
 * la capa a lo visible en ese momento y al deslizar la foto sale cortada.
 */
export function HeroBackdrop({ images, name, priority = false }: HeroBackdropProps) {
  if (images.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      <BackGroundImage
        imageSrcs={images}
        alt={name}
        priority={priority}
        className="sticky top-navbar h-[calc(100lvh-var(--spacing-navbar))] bg-muted"
      />
    </div>
  );
}

interface HeroProps {
  /** Ancla de la primera sección de productos. */
  productsAnchor: string;
  /** Hay fotos detrás (HeroBackdrop). Si no, fondo oscuro. */
  hasBackdrop: boolean;
  /** Textos que edita Kristen en «Datos de la tienda»; "" = no se muestra. */
  eyebrow: string;
  /** Título; si viene vacío, quien lo usa pasa el nombre de la tienda. */
  title: string;
  subtitle: string;
  text: string;
}

/**
 * Portada a pantalla completa: una ventana transparente a las fotos de HeroBackdrop. En
 * móvil el texto deja libre abajo lo que mide la barra del navegador (100lvh - 100svh).
 * Colores solo con tokens: overlay (capa sobre la foto) y on-overlay (texto encima).
 */
export function Hero({ productsAnchor, hasBackdrop, eyebrow, title, subtitle, text }: HeroProps) {
  return (
    <section
      aria-label="Portada"
      className={cn(
        "relative isolate flex min-h-section items-end md:items-center",
        !hasBackdrop && "bg-overlay",
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-overlay/80 via-overlay/35 to-overlay/5 md:bg-linear-to-r md:from-overlay/70 md:via-overlay/30 md:to-transparent"
      />

      <div className="mx-auto w-full max-w-7xl px-6 pt-10 pb-[calc(2.5rem+100lvh-100svh)] text-on-overlay md:px-10 md:py-10">
        <div className="max-w-xl space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
          {eyebrow && (
            <p className="inline-block border border-on-overlay/40 px-4 py-1.5 text-xs font-light uppercase tracking-[0.3em] text-on-overlay/90 backdrop-blur-sm">
              {eyebrow}
            </p>
          )}
          <h1 className="font-heading leading-none">
            <span className="block text-5xl font-normal tracking-tight break-words md:text-7xl">{title}</span>
            {subtitle && (
              <span className="mt-2 block text-2xl font-light italic tracking-wide text-on-overlay/85 md:text-3xl">
                {subtitle}
              </span>
            )}
          </h1>
          {text && (
            <p className="max-w-md text-base font-light leading-relaxed whitespace-pre-line text-on-overlay/90 md:text-lg">
              {text}
            </p>
          )}
          <div className="flex flex-wrap gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="bg-background text-foreground hover:bg-background/90"
            >
              <a href={`#${productsAnchor}`}>
                Ver productos
                <ArrowRight className="ml-1 h-4 w-4" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-on-overlay/50 bg-transparent text-on-overlay hover:bg-on-overlay/10 hover:text-on-overlay"
            >
              <Link href="/productos/catalogo">Catálogo completo</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
