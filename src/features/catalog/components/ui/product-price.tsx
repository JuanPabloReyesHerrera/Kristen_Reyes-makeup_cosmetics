"use client";

import { cn } from "@/shared/lib/utils";
import { discountPercent } from "@/shared/lib/money";
import { useFormatPrice } from "@/shared/lib/currency-context";

interface ProductPriceProps {
  price: number;
  compareAtPrice: number | null;
  size?: "sm" | "lg";
  className?: string;
}

/** Precio actual; si hay oferta, el anterior tachado y el % de descuento. */
export function ProductPrice({ price, compareAtPrice, size = "sm", className }: ProductPriceProps) {
  const formatPrice = useFormatPrice();
  const discount = discountPercent(price, compareAtPrice);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2 gap-y-1", className)}>
      <span
        className={cn(
          "font-light tracking-wide text-foreground",
          size === "lg" ? "text-2xl md:text-3xl" : "text-base md:text-xl",
          discount && "text-primary",
        )}
      >
        {formatPrice(price)}
      </span>
      {discount && compareAtPrice && (
        <>
          <s className={cn("text-muted-foreground", size === "lg" ? "text-base" : "text-xs md:text-sm")}>
            {formatPrice(compareAtPrice)}
          </s>
          <DiscountBadge percent={discount} />
        </>
      )}
    </div>
  );
}

export function DiscountBadge({ percent, className }: { percent: number; className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full bg-primary px-2 py-0.5 text-[11px] font-medium text-primary-foreground",
        className,
      )}
    >
      −{percent}%
    </span>
  );
}
