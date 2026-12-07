"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type BackGroundImageProps = {
  imageSrcs: string[];
  alt: string;
  className?: string;
  interval?: number;
};

export function BackGroundImage({
  imageSrcs,
  alt,
  className,
  interval = 4000,
}: BackGroundImageProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (imageSrcs.length <= 1) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % imageSrcs.length);
    }, interval);

    return () => clearInterval(timer);
  }, [imageSrcs.length, interval]);

  const prevIndex = (currentIndex - 1 + imageSrcs.length) % imageSrcs.length;

  return (
    <div className={className ?? "absolute inset-0"}>
      {/* Capa base: imagen anterior, siempre opaca */}
      <div className="absolute inset-0 w-full h-full">
        <Image
          className="object-cover md:object-[center_10%]"
          src={imageSrcs[prevIndex]}
          alt={alt}
          sizes="100vw"
          fill
        />
      </div>

      {/* Capa superior: se remonta con cada cambio de key → animación siempre desde 0 */}
      <div
        key={currentIndex}
        className="absolute inset-0 w-full h-full animate-fade-in"
      >
        <Image
          className="object-cover md:object-[center_10%]"
          src={imageSrcs[currentIndex]}
          alt={alt}
          sizes="100vw"
          fill
          priority
        />
      </div>
    </div>
  );
}
