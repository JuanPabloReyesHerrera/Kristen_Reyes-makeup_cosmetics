import { ExternalLink, MessageCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface ContactPageProps {
  /** WhatsApp de pedidos (solo dígitos); "" = no se muestra el botón. */
  whatsapp: string;
  socials: { page: string; userId: string; link: string }[];
}

const GREETING = "Hola, quiero hacer una consulta.";

export function ContactPage({ whatsapp, socials }: ContactPageProps) {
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
        {socials.map((social) => (
          <Button key={social.link} asChild size="lg" variant="outline">
            <a href={social.link} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              <span className="capitalize">{social.page}</span>&nbsp;· @{social.userId}
            </a>
          </Button>
        ))}
        {!whatsapp && socials.length === 0 && (
          <p className="text-sm text-muted-foreground">Pronto publicaremos nuestros datos de contacto.</p>
        )}
      </div>
    </main>
  );
}
