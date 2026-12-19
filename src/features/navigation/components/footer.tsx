import Link from "next/link";
import { MessageCircle } from "lucide-react";
import type { SocialLink } from "@/shared/domain/types";
import { primaryFirst, socialHandle, socialLabel } from "@/shared/lib/social";
import { SocialIcon } from "@/shared/ui/social-icon";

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
  /** Redes sociales; la principal sale primero. */
  socials: SocialLink[];
  /** Políticas publicadas (privacidad, términos, devoluciones). */
  policies: { href: string; title: string }[];
}

export function Footer({ whatsapp, name, socials, policies }: FooterProps) {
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
          {(whatsapp || socials.length > 0) && <p className="font-medium">Escríbenos</p>}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <MessageCircle aria-hidden className="size-4 shrink-0" />
              WhatsApp
            </a>
          )}
          {primaryFirst(socials).map((social) => (
            <a
              key={social.url}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
            >
              <SocialIcon platform={social.platform} className="size-4 shrink-0" />
              <span className="min-w-0 break-words">
                {[socialLabel(social.platform), socialHandle(social)].filter(Boolean).join(" · ")}
              </span>
            </a>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center gap-2 border-t border-border px-4 py-4 text-center text-xs text-muted-foreground sm:flex-row sm:justify-center sm:gap-6">
        <p>
          © {new Date().getFullYear()} {name}
        </p>
        {policies.length > 0 && (
          <nav aria-label="Políticas" className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {policies.map((policy) => (
              <Link key={policy.href} href={policy.href} className="hover:text-foreground">
                {policy.title}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </footer>
  );
}
