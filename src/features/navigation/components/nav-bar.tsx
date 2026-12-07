import { DesktopNavbar } from "./desktop-navbar";
import { MobileNavbar } from "./mobile-navbar";
import Link from "next/link";
import { Button } from "@/shared/ui/button";
import Image from "next/image";
import { siteConfig } from "@/shared/config/site.config";
import type { StoreBrand } from "@/shared/domain/types";
import { BuyBotton } from "@/features/cart";
import { buildNavLinks, type NavSubLink } from "../core/types";

/**
 * Navbar
 *
 * Renders DesktopNavbar (hidden on <md) and MobileNavbar (hidden on md+).
 * Each child is self-contained and handles its own visibility via Tailwind classes.
 *
 * Usage:
 *   <Navbar />
 *
 * Place inside a <header> with your preferred sticky/border styling, e.g.:
 *   <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-sm">
 *     <div className="container mx-auto px-4">
 *       <Navbar />
 *     </div>
 *   </header>
 */
interface NavbarProps {
  /** Categorías principales para el desplegable «Categorías» (desde la base). */
  categories?: NavSubLink[];
  /** Nombre y logos (los edita Kristen en Datos de la tienda). */
  brand: Pick<StoreBrand, "name" | "logoLight" | "logoDark">;
}

// El logo nunca pasa de 40 px de alto ni 160 px de ancho, sea cual sea la imagen subida.
const LOGO_BOX = "h-10 w-auto max-w-40";

export function Navbar({ categories = [], brand }: NavbarProps) {
  const links = buildNavLinks(categories);
  const logoSize: number = 120;
  return (
    <nav className="fixed top-0 left-0 flex h-navbar w-full items-center justify-between px-4 bg-background z-1000">
      {/* Brand */}
      <Button variant={"ghost"} className="rounded-3xl">
        <Link
          href={"/"}
          className="flex items-center gap-2 shrink-0 font-bold text-lg tracking-tight"
        >
          <Image
            width={logoSize}
            height={logoSize}
            src={brand.logoLight}
            alt={brand.name}
            className={`${siteConfig.logo.root.className} ${LOGO_BOX}`}
          />
          <Image
            width={logoSize}
            height={logoSize}
            src={brand.logoDark}
            className={`${siteConfig.logo.dark.className} ${LOGO_BOX}`}
            alt={brand.name}
          />
        </Link>
      </Button>

      {/* Desktop: visible md+ */}
      <DesktopNavbar links={links} />

      {/* Mobile: visible below md */}
      <MobileNavbar links={links} />
      {/* CTA */}
      <BuyBotton />
    </nav>
  );
}
