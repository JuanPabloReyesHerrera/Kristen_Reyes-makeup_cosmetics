import type { ComponentProps } from "react";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/shared/ui/button";

type CartButtonViewProps = ComponentProps<typeof Button> & { count: number };

/** Presentacional: icono de bolsa con contador. Reenvía props para `SheetTrigger asChild`. */
export function CartButtonView({ count, ...props }: CartButtonViewProps) {
  return (
    <Button
      variant="outline"
      className="relative size-10 [&_svg]:size-6!"
      aria-label={count > 0 ? `Abrir carrito (${count})` : "Abrir carrito"}
      {...props}
    >
      <ShoppingBag />
      {count > 0 && (
        // key={count}: al cambiar la cantidad el número se vuelve a montar y «salta».
        <span
          key={count}
          className="absolute -top-1.5 -right-1.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.7rem] leading-5 text-primary-foreground animate-in zoom-in-50 duration-300"
        >
          {count}
        </span>
      )}
    </Button>
  );
}
