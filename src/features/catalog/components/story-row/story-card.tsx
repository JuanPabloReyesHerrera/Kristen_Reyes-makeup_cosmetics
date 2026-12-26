"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/shared/domain/types";
import { discountPercent } from "@/shared/lib/money";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { imageSrc } from "../../core/image-src";
import { DiscountBadge } from "../ui/product-price";

interface StoryCardProps {
  product: Product;
  href: string;
  eager?: boolean;
  /** Copia repetida de la fila: se puede tocar, pero el teclado la salta. */
  hidden?: boolean;
}

/** Tarjeta alta y redondeada, como la vista previa de una historia: foto, nombre y precio. */
export function StoryCard({ product, href, eager = false, hidden = false }: StoryCardProps) {
  const formatPrice = useFormatPrice();
  const discount = discountPercent(product.price, product.compareAtPrice);
  const [failed, setFailed] = useState(!product.cover);

  return (
    <Link
      href={href}
      draggable={false}
      tabIndex={hidden ? -1 : undefined}
      aria-label={`${product.name}, ${formatPrice(product.price)}`}
      className="group relative block aspect-9/14 w-[34vw] max-w-40 shrink-0 overflow-hidden rounded-2xl bg-muted ring-1 ring-on-overlay/20 transition-transform duration-300 focus-visible:ring-3 focus-visible:ring-ring md:w-44 md:max-w-none hover:scale-[1.03]"
    >
      {failed ? (
        <span className="absolute inset-0 flex items-center justify-center text-[10px] tracking-widest text-muted-foreground uppercase">
          Sin imagen
        </span>
      ) : (
        <Image
          src={imageSrc(product.cover)}
          alt=""
          fill
          draggable={false}
          loading={eager ? "eager" : "lazy"}
          sizes="(min-width: 768px) 176px, 34vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          onError={() => setFailed(true)}
        />
      )}
      {discount && <DiscountBadge percent={discount} className="absolute top-2 left-2" />}
      <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-overlay/85 via-overlay/40 to-transparent px-2.5 pt-10 pb-2.5 text-on-overlay md:px-3 md:pb-3">
        <span className="line-clamp-2 text-xs leading-snug font-medium md:text-sm">{product.name}</span>
        <span className="mt-0.5 block text-xs font-light text-on-overlay/90 md:text-sm">
          {formatPrice(product.price)}
        </span>
      </span>
    </Link>
  );
}
