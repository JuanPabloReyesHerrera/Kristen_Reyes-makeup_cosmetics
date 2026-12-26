"use client";

import type { ComponentProps, MouseEvent } from "react";

/**
 * Enlace a una sección de la misma página (`#id`) que baja o sube con desplazamiento suave.
 * Si la persona pidió menos movimiento en su sistema, salta directo. Sin JavaScript funciona
 * como un enlace normal.
 */
export function SmoothAnchor({ href, onClick, ...props }: ComponentProps<"a"> & { href: `#${string}` }) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    const target = document.getElementById(href.slice(1));
    if (event.defaultPrevented || !target) return;
    event.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", href);
  };
  return <a href={href} onClick={handleClick} {...props} />;
}
