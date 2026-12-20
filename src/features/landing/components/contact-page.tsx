import type { ReactNode } from "react";
import { MessageCircle } from "lucide-react";
import type { SocialLink } from "@/shared/domain/types";
import { primaryFirst, socialHandle, socialLabel } from "@/shared/lib/social";
import { Button } from "@/shared/ui/button";
import { SocialIcon } from "@/shared/ui/social-icon";

interface ContactPageProps {
  /** WhatsApp de pedidos (solo dígitos); "" = no se muestra el botón. */
  whatsapp: string;
  /** Redes sociales; la principal va como botón y las demás debajo. */
  socials: SocialLink[];
  /** Bloque de información legal (lo arma la ruta con policies); opcional. */
  legal?: ReactNode;
}

const GREETING = "Hola, quiero hacer una consulta.";

const socialText = (social: SocialLink) =>
  [socialLabel(social.platform), socialHandle(social)].filter(Boolean).join(" · ");

export function ContactPage({ whatsapp, socials, legal }: ContactPageProps) {
  const [primary, ...others] = primaryFirst(socials);
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-8 px-4 py-16 text-center md:py-24">
      <header className="space-y-2">
        <h1 className="font-heading text-4xl font-light tracking-wide md:text-5xl">Contacto</h1>
        <p className="text-muted-foreground">
          ¿Tienes dudas sobre un producto o un pedido? Escríbenos y te respondemos.
        </p>
      </header>

      <div className="flex w-full flex-col gap-3 sm:w-auto">
        {whatsapp && (
          <Button asChild size="lg">
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(GREETING)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Escribir por WhatsApp
            </a>
          </Button>
        )}
        {primary && (
          <Button asChild size="lg" variant={whatsapp ? "outline" : "default"}>
            <a href={primary.url} target="_blank" rel="noopener noreferrer">
              <SocialIcon platform={primary.platform} className="mr-2 h-4 w-4" />
              {socialText(primary)}
            </a>
          </Button>
        )}
        {!whatsapp && !primary && (
          <p className="text-sm text-muted-foreground">Pronto publicaremos nuestros datos de contacto.</p>
        )}
      </div>

      {others.length > 0 && (
        <section className="space-y-3 text-sm">
          <h2 className="text-muted-foreground">También estamos en</h2>
          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
            {others.map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-primary"
                >
                  <SocialIcon platform={social.platform} className="size-4 shrink-0" />
                  {socialText(social)}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {legal}
    </main>
  );
}
