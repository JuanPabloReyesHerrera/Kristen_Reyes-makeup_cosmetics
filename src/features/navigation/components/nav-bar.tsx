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
const LOGO_SIZE = 120;

/** Logo de un modo (claro u oscuro); si Kristen no lo subió, el nombre escrito. */
const Logo = ({ src, name, className }: { src: string; name: string; className: string }) =>
  src ? (
    <Image width={LOGO_SIZE} height={LOGO_SIZE} src={src} alt={name} className={`${className} ${LOGO_BOX}`} />
  ) : (
    <span className={`${className} font-heading font-normal`}>{name}</span>
  );

export function Navbar({ categories = [], brand }: NavbarProps) {
  const links = buildNavLinks(categories);
  return (
    // z-40: por debajo de los paneles y diálogos (z-50), para no taparles el título ni la ✕.
    <nav className="fixed top-0 left-0 flex h-navbar w-full items-center justify-between pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))] bg-background z-40">
      {/* Brand */}
      <Button variant={"ghost"} className="rounded-3xl">
        <Link
          href={"/"}
          className="flex items-center gap-2 shrink-0 font-bold text-lg tracking-tight"
        >
          <Logo src={brand.logoLight} name={brand.name} className={siteConfig.logo.root.className} />
          <Logo src={brand.logoDark} name={brand.name} className={siteConfig.logo.dark.className} />
        </Link>
      </Button>

      {/* Desktop: visible md+ */}
      <DesktopNavbar links={links} />

      {/* Carrito (siempre visible) y menú móvil (solo por debajo de md) */}
      <div className="flex shrink-0 items-center gap-2">
        <BuyBotton />
        <MobileNavbar links={links} name={brand.name} />
      </div>
    </nav>
  );
}
