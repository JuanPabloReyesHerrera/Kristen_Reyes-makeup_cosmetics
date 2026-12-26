"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Product } from "@/shared/domain/types";
import { productHref } from "../../core/routes";
import { StoryCard } from "./story-card";

interface ProductStoryRowProps {
  products: Product[];
  title: string;
  viewAllHref: string;
  viewAllLabel?: string;
  /** Velocidad del avance solo, en px por segundo. */
  speed?: number;
  /** Las primeras fotos cargan de inmediato (si la fila se ve al abrir la página). */
  eager?: boolean;
}

/** Después de tocar, arrastrar o pasar el ratón, cuánto espera para volver a avanzar sola. */
const RESUME_MS = 1800;
/** Movimiento mínimo para que cuente como arrastre y no como toque (abre el producto). */
const DRAG_PX = 6;
/** Cuánto frena el impulso al soltar (por segundo). */
const FRICTION = 3.5;

/**
 * Fila infinita de productos, al estilo de las historias de Instagram: avanza sola, se
 * arrastra con el dedo, el ratón o el trackpad y nunca llega a un final (la lista se repite).
 * Se mueve con transform (sin scroll del navegador), así va fluida también en el iPhone y el
 * scroll vertical de la página sigue igual (touch-action: pan-y).
 */
export function ProductStoryRow({
  products,
  title,
  viewAllHref,
  viewAllLabel = "Ver todo",
  speed = 28,
  eager = false,
}: ProductStoryRowProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const setRef = useRef<HTMLDivElement>(null);
  // Cuántas veces se repite la lista: al menos lo justo para llenar el ancho y una más.
  const [copies, setCopies] = useState(2);

  // Estado del movimiento en refs: cambia en cada cuadro y no debe volver a pintar React.
  const motion = useRef({
    x: 0, // desplazamiento dentro de una copia de la lista [0, setWidth)
    setWidth: 0,
    velocity: 0, // impulso al soltar, px/s
    holdUntil: 0, // hasta cuándo no avanza sola (ms, performance.now)
    hovering: false,
    focused: false,
    visible: true,
    reducedMotion: false,
    drag: null as null | { id: number; startX: number; lastX: number; lastT: number; moved: boolean },
    suppressClick: false,
  });

  // Mide el ancho de una copia y decide cuántas copias hacen falta.
  useEffect(() => {
    const viewport = viewportRef.current;
    const set = setRef.current;
    if (!viewport || !set) return;
    const measure = () => {
      const m = motion.current;
      m.setWidth = set.offsetWidth;
      if (m.setWidth > 0) {
        m.x = ((m.x % m.setWidth) + m.setWidth) % m.setWidth;
        setCopies(Math.max(2, Math.ceil(viewport.offsetWidth / m.setWidth) + 1));
      }
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    observer.observe(set);
    return () => observer.disconnect();
  }, [products]);

  // Bucle de animación: solo corre mientras la fila está en pantalla y la pestaña visible.
  useEffect(() => {
    const m = motion.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMedia = () => (m.reducedMotion = media.matches);
    onMedia();
    media.addEventListener("change", onMedia);

    let frame = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!m.drag && m.setWidth > 0) {
        const auto =
          !m.reducedMotion && !m.hovering && !m.focused && now > m.holdUntil ? speed : 0;
        m.x += (auto + m.velocity) * dt;
        m.velocity *= Math.exp(-FRICTION * dt);
        if (Math.abs(m.velocity) < 5) m.velocity = 0;
        m.x = ((m.x % m.setWidth) + m.setWidth) % m.setWidth;
      }
      track.style.transform = `translate3d(${-m.x}px,0,0)`;
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (frame || !m.visible || document.hidden) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    const io = new IntersectionObserver(([entry]) => {
      m.visible = entry.isIntersecting;
      if (m.visible) start();
      else stop();
    });
    io.observe(viewport);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMedia);
    };
  }, [speed]);

  const hold = () => (motion.current.holdUntil = performance.now() + RESUME_MS);

  const onPointerDown = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const m = motion.current;
    m.velocity = 0;
    m.suppressClick = false;
    m.drag = { id: e.pointerId, startX: e.clientX, lastX: e.clientX, lastT: e.timeStamp, moved: false };
  };

  const onPointerMove = (e: ReactPointerEvent) => {
    const m = motion.current;
    const drag = m.drag;
    if (!drag || drag.id !== e.pointerId) return;
    if (!drag.moved && Math.abs(e.clientX - drag.startX) > DRAG_PX) {
      drag.moved = true;
      viewportRef.current?.setPointerCapture(e.pointerId);
    }
    if (!drag.moved) return;
    const dx = e.clientX - drag.lastX;
    const dt = Math.max(1, e.timeStamp - drag.lastT) / 1000;
    m.x -= dx;
    // Velocidad suavizada, para que el impulso al soltar no dependa de un solo cuadro.
    m.velocity = 0.8 * (-dx / dt) + 0.2 * m.velocity;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
  };

  const endDrag = (e: ReactPointerEvent) => {
    const m = motion.current;
    const drag = m.drag;
    if (!drag || drag.id !== e.pointerId) return;
    // Si se quedó quieto antes de soltar, no hay impulso.
    if (!drag.moved || e.timeStamp - drag.lastT > 80) m.velocity = 0;
    m.velocity = Math.max(-4000, Math.min(4000, m.velocity));
    m.suppressClick = drag.moved;
    m.drag = null;
    hold();
  };

  if (!products.length) return null;

  return (
    <section aria-label={title} className="space-y-3 md:space-y-4">
      <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-4 px-4 md:px-8">
        <h2 className="font-heading text-2xl font-light tracking-wide text-on-overlay md:text-3xl">
          {title}
        </h2>
        <Link
          href={viewAllHref}
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-on-overlay/40 px-4 py-1.5 text-xs font-medium tracking-widest text-on-overlay uppercase backdrop-blur-sm transition-colors hover:bg-on-overlay/10"
        >
          {viewAllLabel}
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <div
        ref={viewportRef}
        role="group"
        aria-roledescription="carrusel"
        aria-label={title}
        className="cursor-grab touch-pan-y overflow-hidden select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerEnter={(e) => e.pointerType === "mouse" && (motion.current.hovering = true)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") motion.current.hovering = false;
        }}
        onFocus={() => (motion.current.focused = true)}
        onBlur={() => {
          motion.current.focused = false;
          hold();
        }}
        onWheel={(e) => {
          // Trackpad o rueda horizontal: mueve la fila. La rueda vertical sigue bajando la página.
          if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
          motion.current.x += e.deltaX;
          motion.current.velocity = 0;
          hold();
        }}
        onClickCapture={(e) => {
          // Un arrastre no abre el producto que quedó bajo el dedo.
          if (motion.current.suppressClick) {
            e.preventDefault();
            e.stopPropagation();
            motion.current.suppressClick = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        <div ref={trackRef} className="flex w-max will-change-transform">
          {Array.from({ length: copies }, (_, copy) => (
            <div
              key={copy}
              ref={copy === 0 ? setRef : undefined}
              className="flex gap-3 pr-3 md:gap-4 md:pr-4"
              // Las copias son solo para el efecto infinito: los lectores de pantalla y el
              // teclado ven la lista una sola vez (no `inert`: también bloquearía el toque).
              aria-hidden={copy > 0 || undefined}
            >
              {products.map((product, i) => (
                <StoryCard
                  key={product.id}
                  product={product}
                  href={productHref(product.slug)}
                  eager={eager && copy === 0 && i < 6}
                  hidden={copy > 0}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
