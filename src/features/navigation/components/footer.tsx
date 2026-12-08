import Link from "next/link";
import { siteConfig } from "@/shared/config/site.config";

const LINKS = [
  { href: "/productos/catalogo", label: "Catálogo" },
  { href: "/productos", label: "Categorías" },
  { href: "/productos/novedades", label: "Novedades" },
  { href: "/productos/ofertas", label: "Ofertas" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

interface FooterProps {
  /** WhatsApp de pedidos (solo dígitos); "" = no se muestra. */
  whatsapp: string;
  /** Nombre de la empresa (lo edita Kristen en Datos de la tienda). */
  name: string;
}

export function Footer({ whatsapp, name }: FooterProps) {
  return (
    <footer className="relative z-10 mt-auto border-t border-border bg-background pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 md:grid-cols-3 md:px-8">
        <div className="space-y-2">
          <p className="font-heading text-2xl font-light tracking-wide">{name}</p>
          <p className="text-sm text-muted-foreground">Makeup &amp; Cosmetics</p>
        </div>

        <nav aria-label="Enlaces del pie">
          <ul className="grid grid-cols-2 gap-2 text-sm">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-muted-foreground hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-2 text-sm">
          <p className="font-medium">Escríbenos</p>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-muted-foreground hover:text-foreground"
            >
              WhatsApp
            </a>
          )}
          {siteConfig.socials.map((social) => (
            <a
              key={social.link}
              href={social.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block capitalize text-muted-foreground hover:text-foreground"
            >
              {social.page} · @{social.userId}
            </a>
          ))}
        </div>
      </div>
      <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {name}
      </p>
    </footer>
  );
}
