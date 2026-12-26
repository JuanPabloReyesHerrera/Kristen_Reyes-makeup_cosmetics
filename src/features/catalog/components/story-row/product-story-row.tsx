"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductFull } from "@/shared/domain/types";
import { ProductCard } from "../ui/product-card";

interface ProductStoryRowProps {
  products: ProductFull[];
  /** Nombre de la fila para lectores de pantalla (p. ej. «Más vendidos»). */
  label: string;
  /** Primeras fotos visibles al abrir la página: cargan de inmediato. */
  eager?: boolean;
}

/** Tope de repeticiones de la lista, para no crecer sin fin en memoria. */
const MAX_COPIES = 40;
/** Píxeles que hay que mover el ratón para que cuente como arrastre y no como clic. */
const DRAG_THRESHOLD = 6;

/**
 * Fila de productos con desplazamiento horizontal nativo (dedo, trackpad, rueda, teclado),
 * como la bandeja de historias de Instagram.
 * - Infinita solo hacia adelante: al acercarse al final se añade otra copia de la lista.
 *   Hacia atrás, el límite es donde empezó (el inicio de la fila).
 * - No avanza sola.
 * - Con ratón también se arrastra; en escritorio hay flechas.
 */
export function ProductStoryRow({ products, label, eager = false }: ProductStoryRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(1);
  const [atStart, setAtStart] = useState(true);
  const drag = useRef({ active: false, moved: false, startX: 0, startScroll: 0 });
  const suppressClick = useRef(false);

  /** Añade una copia si falta menos de dos pantallas para el final. */
  const extendIfNeeded = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 1);
    if (el.scrollLeft + el.clientWidth * 3 >= el.scrollWidth) {
      setCopies((c) => Math.min(MAX_COPIES, c + 1));
    }
  }, []);

  // Al cambiar el tamaño (o al añadirse una copia) se vuelve a revisar: así la fila
  // siempre tiene contenido de sobra a la derecha.
  useEffect(() => {
    const track = trackRef.current;
    const el = scrollerRef.current;
    if (!track || !el) return;
    const observer = new ResizeObserver(extendIfNeeded);
    observer.observe(track);
    observer.observe(el);
    return () => observer.disconnect();
  }, [extendIfNeeded]);

  const step = (direction: 1 | -1) => {
    const el = scrollerRef.current;
    if (el) el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  // Arrastre con ratón (el dedo y el trackpad ya usan el desplazamiento nativo).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    suppressClick.current = false; // un arrastre anterior que no terminó en clic no bloquea este
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    drag.current = { active: true, moved: false, startX: e.clientX, startScroll: el.scrollLeft };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const el = scrollerRef.current;
    if (!d.active || !el) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
    if (!d.moved) {
      d.moved = true;
      el.setPointerCapture(e.pointerId);
    }
    el.scrollLeft = d.startScroll - dx;
  };
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (d.moved) {
      suppressClick.current = true;
      if (scrollerRef.current?.hasPointerCapture(e.pointerId)) {
        scrollerRef.current.releasePointerCapture(e.pointerId);
      }
    }
  };

  if (!products.length) return null;

  return (
    <div className="group/row relative">
      <div
        ref={scrollerRef}
        role="region"
        aria-label={label}
        tabIndex={0}
        onScroll={extendIfNeeded}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (suppressClick.current) {
            e.preventDefault();
            e.stopPropagation();
            suppressClick.current = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        className="no-scrollbar snap-x snap-proximity overflow-x-auto overscroll-x-contain scroll-px-4 focus-visible:outline-none md:scroll-px-8"
      >
        <div ref={trackRef} className="flex w-max gap-4 px-4 pb-2 md:gap-6 md:px-8">
          {Array.from({ length: copies }, (_, copy) =>
            products.map((product, i) => (
              <div key={`${copy}-${product.id}`} className="snap-start">
                <ProductCard product={product} index={i} eager={eager && copy === 0 && i < 4} />
              </div>
            )),
          )}
        </div>
      </div>

      {/* Flechas en escritorio. La de atrás desaparece en el inicio (no hay nada antes). */}
      <button
        type="button"
        onClick={() => step(-1)}
        aria-label={`${label}: anteriores`}
        className={`absolute top-1/3 left-3 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-border bg-background/95 shadow-sm backdrop-blur-sm transition-all hover:scale-105 hover:bg-background md:flex ${
          atStart
            ? "pointer-events-none opacity-0"
            : "opacity-0 group-hover/row:opacity-100 focus-visible:opacity-100"
        }`}
      >
        <ChevronLeft className="h-5 w-5 text-foreground" />
      </button>
      <button
        type="button"
        onClick={() => step(1)}
        aria-label={`${label}: siguientes`}
        className="absolute top-1/3 right-3 z-10 hidden h-12 w-12 items-center justify-center rounded-full border border-border bg-background/95 opacity-0 shadow-sm backdrop-blur-sm transition-all group-hover/row:opacity-100 hover:scale-105 hover:bg-background focus-visible:opacity-100 md:flex"
      >
        <ChevronRight className="h-5 w-5 text-foreground" />
      </button>
    </div>
  );
}
