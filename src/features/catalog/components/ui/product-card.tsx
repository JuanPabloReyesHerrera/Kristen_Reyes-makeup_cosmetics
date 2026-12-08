"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/features/cart";
import { type ProductFull } from "@/shared/domain/types";
import { discountPercent } from "@/shared/lib/money";
import { imageSrc } from "../../core/image-src";
import { productHref } from "../../core/routes";
import { DiscountBadge, ProductPrice } from "./product-price";

interface ProductCardProps {
  product: ProductFull;
  index: number;
  /** "carousel" (ancho fijo, animación escalonada) o "grid" (ocupa su celda). */
  layout?: "carousel" | "grid";
  /** Foto visible al abrir la página: carga de inmediato y sin aparición gradual. */
  eager?: boolean;
}

export const ProductCard = ({
  product,
  index,
  layout = "carousel",
  eager = false,
}: ProductCardProps) => {
  const discount = discountPercent(product.price, product.compareAtPrice);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(!product.cover);
  const isCarousel = layout === "carousel";

  return (
    <div
      className={`${isCarousel ? "w-[44vw] shrink-0 sm:w-64 lg:w-72" : "w-full"} transition-transform hover:scale-[1.02]`}
      style={
        isCarousel
          ? {
              animation: "fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) backwards",
              animationDelay: `${index * 0.1}s`,
            }
          : undefined
      }
    >
      <Link
        href={productHref(product.slug)}
        aria-label={product.name}
        className="group relative block overflow-hidden bg-muted aspect-3/4 rounded-sm"
      >
        {/* Image */}
        {!imageFailed && (
          <Image
            src={imageSrc(product.cover)}
            alt={product.name}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 320px, (min-width: 768px) 33vw, 50vw"
            className={`object-cover transition-all duration-700 hover:scale-105 ${
              eager || imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
          />
        )}

        {/* Loading State */}
        {!eager && !imageLoaded && !imageFailed && (
          <div className="absolute inset-0 animate-pulse bg-muted" />
        )}

        {/* Sin imagen */}
        {imageFailed && (
          <div className="absolute inset-0 flex items-center justify-center bg-muted text-xs tracking-widest text-muted-foreground uppercase">
            Sin imagen
          </div>
        )}

        {/* Hover Overlay with Characteristics */}
        <div className="absolute inset-0 bg-overlay/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4 md:p-6">
          <div className="space-y-1 md:space-y-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            {product.characteristics.slice(0, 2).map((char, idx) => (
              <div key={idx} className="text-on-overlay/90 text-xs md:text-sm">
                <span className="font-light tracking-wide">{char.label}:</span>
                <span className="ml-2 font-normal">{char.value}</span>
              </div>
            ))}
          </div>
        </div>

        {discount && <DiscountBadge percent={discount} className="absolute left-2 top-2" />}
      </Link>

      {/* Product Info */}
      <div className="mt-3 md:mt-4 space-y-1 md:space-y-2">
        <h3 className="text-sm md:text-lg font-light tracking-wide text-foreground font-heading">
          <Link href={productHref(product.slug)} className="block hover:underline underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed hidden md:block">
          {product.description}
        </p>
        <ProductPrice
          price={product.price}
          compareAtPrice={product.compareAtPrice}
          className="pt-1 md:pt-2"
        />
        <div className="pt-2 [&_button]:shrink-0 flex flex-wrap">
          <AddToCartButton product={product} />
        </div>
      </div>
    </div>
  );
};
