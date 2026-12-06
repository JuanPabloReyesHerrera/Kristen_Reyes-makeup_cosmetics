"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/shared/lib/utils";
import { imageSrc } from "../../core/image-src";

interface ProductGalleryProps {
  images: string[];
  alt: string;
}

/** Foto grande y miniaturas para cambiarla. */
export function ProductGallery({ images, alt }: ProductGalleryProps) {
  const [selected, setSelected] = useState(0);
  const current = images[selected];

  return (
    <div className="space-y-3">
      <div className="relative aspect-3/4 overflow-hidden rounded-sm bg-muted">
        {current ? (
          <Image
            key={current}
            src={imageSrc(current)}
            alt={alt}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover animate-fade-in"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-muted-foreground">
            Sin imagen
          </div>
        )}
      </div>

      {images.length > 1 && (
        <ul className="grid grid-cols-5 gap-2">
          {images.map((src, index) => (
            <li key={src + index}>
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`Ver foto ${index + 1}`}
                aria-current={index === selected}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-sm border-2 transition-colors",
                  index === selected ? "border-primary" : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <Image src={imageSrc(src)} alt="" fill sizes="96px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
