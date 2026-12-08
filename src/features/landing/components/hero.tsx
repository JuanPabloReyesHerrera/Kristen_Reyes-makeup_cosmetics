import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";
import { BackGroundImage } from "./background-image";

interface HeroProps {
  /** Fotos de fondo (las elige Kristen en «Datos de la tienda»). Sin fotos, fondo oscuro. */
  images: string[];
  name: string;
  /** Ancla de la primera sección de productos. */
  productsAnchor: string;
  /** Solo si el hero es lo primero de la página: precarga la foto. */
  priority?: boolean;
}

/**
 * Portada a pantalla completa con las fotos quietas bajo el menú: la sección es una
 * ventana que pasa por encima al hacer scroll. En móvil el texto deja libre abajo lo que
 * mide la barra del navegador (100lvh - 100svh). Se usa sticky y no fixed
 * porque en el iPhone lo fixed depende de la barra del navegador. El contenedor sobresale
 * una pantalla arriba y abajo para que la foto no se despegue mientras la sección se ve;
 * overflow-clip la recorta (overflow-hidden rompería el sticky). Colores solo con tokens:
 * overlay (capa sobre la foto) y on-overlay (texto encima).
 */
export function Hero({ images, name, productsAnchor, priority = false }: HeroProps) {
  return (
    <section
      aria-label="Portada"
      className={cn(
        "relative isolate flex min-h-section items-end overflow-clip md:items-center",
        images.length > 0 ? "bg-muted" : "bg-overlay",
      )}
    >
      {images.length > 0 && (
        <div className="pointer-events-none absolute inset-x-0 -inset-y-[100lvh] -z-20">
          <BackGroundImage
            imageSrcs={images}
            alt={name}
            priority={priority}
            className="sticky top-navbar will-change-transform h-[calc(100lvh-var(--spacing-navbar))]"
          />
        </div>
      )}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-overlay/80 via-overlay/35 to-overlay/5 md:bg-linear-to-r md:from-overlay/70 md:via-overlay/30 md:to-transparent"
      />

      <div className="mx-auto w-full max-w-7xl px-6 pt-10 pb-[calc(2.5rem+100lvh-100svh)] text-on-overlay md:px-10 md:py-10">
        <div className="max-w-xl space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
          <p className="inline-block border border-on-overlay/40 px-4 py-1.5 text-xs font-light uppercase tracking-[0.3em] text-on-overlay/90 backdrop-blur-sm">
            Professional Makeup
          </p>
          <h1 className="font-heading leading-none">
            <span className="block text-5xl font-normal tracking-tight md:text-7xl">Kristen</span>
            <span className="mt-2 block text-2xl font-light italic tracking-wide text-on-overlay/85 md:text-3xl">
              Beauty &amp; Model
            </span>
          </h1>
          <p className="max-w-md text-base font-light leading-relaxed text-on-overlay/90 md:text-lg">
            Especialista certificada en makeup profesional, cosmética de lujo y creación de looks únicos para
            cada ocasión especial.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90">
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
