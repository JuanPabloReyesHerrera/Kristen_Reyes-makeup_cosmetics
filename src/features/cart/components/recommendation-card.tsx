import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";
import type { Product } from "@/shared/domain/types";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { imageSrc } from "@/shared/lib/image-src";
import { discountPercent } from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { SheetClose } from "@/shared/ui/sheet";

interface RecommendationCardProps {
  product: Product;
  href: string;
  onAdd: () => void;
}

/** Producto sugerido dentro del carrito (presentacional). El enlace cierra el panel. */
export function RecommendationCard({ product, href, onAdd }: RecommendationCardProps) {
  const formatPrice = useFormatPrice();
  const discount = discountPercent(product.price, product.compareAtPrice);
  return (
    <li className="flex w-32 shrink-0 snap-start flex-col gap-1.5">
      <SheetClose asChild>
        <Link href={href} className="group space-y-1.5">
          <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
            {product.cover && (
              <Image src={imageSrc(product.cover)} alt="" fill sizes="128px" className="object-cover" />
            )}
            {discount && (
              <span className="absolute top-1.5 left-1.5 rounded-full bg-primary px-1.5 text-[11px] leading-5 font-medium text-primary-foreground">
                −{discount}%
              </span>
            )}
          </div>
          <p className="line-clamp-2 min-h-8 text-xs leading-4 font-medium text-foreground group-hover:underline">
            {product.name}
          </p>
        </Link>
      </SheetClose>
      <p className="text-sm text-primary">
        {formatPrice(product.price)}
        {discount && product.compareAtPrice && (
          <s className="ml-1.5 text-xs text-muted-foreground">{formatPrice(product.compareAtPrice)}</s>
        )}
      </p>
      <Button type="button" variant="outline" size="sm" aria-label={`Agregar ${product.name}`} onClick={onAdd}>
        <Plus />
        Agregar
      </Button>
    </li>
  );
}
