"use client";

import { useEffect, useRef } from "react";

interface LoadMoreSentinelProps {
  onVisible: () => void;
  disabled?: boolean;
}

/**
 * Elemento invisible al final de la lista. Cuando entra en pantalla llama a
 * `onVisible`. El observador se recrea cuando cambia `onVisible`, así vuelve a
 * disparar si el sentinel sigue visible después de cargar una página corta.
 */
export const LoadMoreSentinel = ({ onVisible, disabled }: LoadMoreSentinelProps) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) onVisible();
      },
      { rootMargin: "400px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [onVisible, disabled]);

  return <div ref={ref} aria-hidden className="h-px w-full" />;
};
