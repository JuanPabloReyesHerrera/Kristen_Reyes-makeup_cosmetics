"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/shared/lib/utils";

type BackGroundImageProps = {
  imageSrcs: string[];
  alt: string;
  className?: string;
  interval?: number;
  /** La foto se ve al abrir la página: se precarga. Si no, se descarga antes de llegar, sin competir con lo visible. */
  priority?: boolean;
};

/**
 * Fotos que rotan sin huecos: se descargan por adelantado, una tras otra, se quedan
 * montadas y solo se pasa a una foto que ya cargó. La nueva aparece encima de la anterior.
 */
export function BackGroundImage({
  imageSrcs,
  alt,
  className,
  interval = 4000,
  priority = false,
}: BackGroundImageProps) {
  const [slide, setSlide] = useState<{
    current: number;
    previous: number | null;
  }>({
    current: 0,
    previous: null,
  });
  const [loaded, setLoaded] = useState<number[]>([]);
  const [failed, setFailed] = useState<number[]>([]);
  const { current, previous } = slide;
  const count = imageSrcs.length;

  useEffect(() => {
    const next = Array.from(
      { length: count - 1 },
      (_, i) => (current + i + 1) % count,
    ).find((i) => loaded.includes(i));
    if (next === undefined) return;
    const timer = setTimeout(
      () => setSlide({ current: next, previous: current }),
      interval,
    );
    return () => clearTimeout(timer);
  }, [count, current, interval, loaded]);

  const add = (index: number) => (list: number[]) =>
    list.includes(index) ? list : [...list, index];
  // Las que ya terminaron más la siguiente.
  const mounted = imageSrcs.slice(0, loaded.length + failed.length + 1);

  return (
    <div className={className ?? "absolute inset-0"}>
      {mounted.map((src, index) => (
        <Image
          key={src + index}
          className={cn(
            "object-cover md:object-[center_10%]",
            index === current && "z-10",
            index === current &&
              previous !== null &&
              "animate-in fade-in duration-700",
            index !== current && index !== previous && "opacity-0",
          )}
          src={src}
          alt={index === current ? alt : ""}
          // La foto es vertical (2:3) y cubre el alto: en el celular se pinta más ancha que la pantalla.
          sizes="max(100vw, 67vh)"
          fill
          {...(priority && index === 0
            ? { priority: true }
            : { loading: "eager", fetchPriority: "low" })}
          onLoad={() => setLoaded(add(index))}
          onError={() => setFailed(add(index))}
        />
      ))}
    </div>
  );
}
