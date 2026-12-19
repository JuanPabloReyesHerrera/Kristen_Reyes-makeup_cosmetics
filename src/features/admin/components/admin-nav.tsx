"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, FolderTree, LayoutDashboard, Package, ScrollText, ShoppingBag, Store } from "lucide-react";
import { cn } from "@/shared/lib/utils";

const LINKS = [
  { href: "/admin", label: "Resumen", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Pedidos", icon: ShoppingBag },
  { href: "/admin/sales", label: "Ventas", icon: ChartNoAxesColumn },
  { href: "/admin/products", label: "Productos", icon: Package },
  { href: "/admin/categories", label: "Categorías", icon: FolderTree },
  { href: "/admin/settings", label: "Datos de la tienda", icon: Store },
  { href: "/admin/policies", label: "Políticas", icon: ScrollText },
];

const isActive = (pathname: string, href: string) =>
  href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

interface AdminNavProps {
  /** "sidebar" en escritorio (vertical), "tabs" en móvil (horizontal con scroll). */
  variant: "sidebar" | "tabs";
}

export function AdminNav({ variant }: AdminNavProps) {
  const pathname = usePathname();
  return (
    <nav
      className={cn(
        variant === "sidebar" ? "flex flex-col gap-1" : "flex gap-1 overflow-x-auto px-4 pb-2",
      )}
    >
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
              active
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
