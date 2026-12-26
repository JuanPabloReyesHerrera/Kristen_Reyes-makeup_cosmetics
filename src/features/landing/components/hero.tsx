import { Children, type ReactNode } from "react";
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
  /** Hay fotos detrás (HeroBackdrop). Si no, fondo oscuro. */
  hasBackdrop: boolean;
  /** Título de la página (nombre de la tienda): va oculto, para buscadores y lectores de pantalla. */
  title: string;
  /** Las filas de productos (más vendidos y novedades). */
  children: ReactNode;
}

/**
 * Portada a pantalla completa: una ventana transparente a las fotos de HeroBackdrop con las
 * filas de productos encima. Si no hay ninguna fila, se ve el título.
 * Colores solo con tokens: overlay (capa sobre la foto) y on-overlay (texto encima).
 */
export function Hero({ hasBackdrop, title, children }: HeroProps) {
  const hasRows = Children.toArray(children).length > 0;
  return (
    <section
      aria-label="Portada"
      className={cn(
        "relative isolate flex min-h-section flex-col justify-center gap-8 py-10 pb-[calc(2.5rem+100lvh-100svh)] md:gap-12 md:py-14",
        !hasBackdrop && "bg-overlay",
      )}
    >
      <div aria-hidden className="absolute inset-0 -z-10 bg-overlay/45" />
      <h1
        className={cn(
          "px-6 font-heading text-5xl font-normal tracking-tight break-words text-on-overlay md:px-10 md:text-7xl",
          hasRows && "sr-only",
        )}
      >
        {title}
      </h1>
      {children}
    </section>
  );
}
