import { Trash2 } from "lucide-react";
import type { CartItem } from "@/shared/domain/types";
import { useFormatPrice } from "@/shared/lib/currency-context";
import { Button } from "@/shared/ui/button";
import { imageSrc } from "@/shared/lib/image-src";
import { QuantitySelector } from "./quantity-selector";

interface CartLineItemProps {
  item: CartItem;
  onQuantityChange: (qty: number) => void;
  onRemove: () => void;
}

export function CartLineItem({ item, onQuantityChange, onRemove }: CartLineItemProps) {
  const formatPrice = useFormatPrice();
  const { product, quantity } = item;
  return (
    <li className="flex gap-3 py-3">
      {product.cover ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageSrc(product.cover)}
          alt={product.name}
          className="size-16 shrink-0 rounded-md bg-muted object-cover"
        />
      ) : (
        <div aria-hidden className="size-16 shrink-0 rounded-md bg-muted" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="truncate font-medium text-foreground">{product.name}</p>
        <p className="text-xs text-muted-foreground">{product.marca}</p>
        <div className="flex items-center justify-between gap-2">
          <QuantitySelector value={quantity} onChange={onQuantityChange} />
          <span className="text-sm font-medium text-primary">
            {formatPrice(product.price * quantity)}
          </span>
        </div>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Quitar ${product.name}`}
        onClick={onRemove}
      >
        <Trash2 />
      </Button>
    </li>
  );
}
