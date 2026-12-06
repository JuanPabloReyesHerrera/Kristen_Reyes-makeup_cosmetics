import Image from "next/image";
import Link from "next/link";
import { Button } from "@/shared/ui/button";

interface AboutPageProps {
  /** Texto de «Sobre mí» (lo escribe Kristen en el panel); párrafos separados por línea en blanco. */
  text: string;
  /** Foto de «Sobre mí»; "" = sin foto. */
  image: string;
  name: string;
}

export function AboutPage({ text, image, name }: AboutPageProps) {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-16 md:px-8 md:py-24">
      <div className={image ? "grid items-start gap-10 md:grid-cols-[2fr_3fr] md:gap-14" : ""}>
        {image && (
          <div className="relative aspect-3/4 overflow-hidden rounded-sm bg-muted">
            <Image src={image} alt={name} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
          </div>
        )}
        <div className="space-y-6">
          <header className="space-y-2">
            <p className="text-xs uppercase tracking-widest text-muted-foreground">Nosotros</p>
            <h1 className="font-heading text-4xl font-light tracking-wide md:text-5xl">{name}</h1>
          </header>
          {paragraphs.length ? (
            paragraphs.map((paragraph, index) => (
              <p key={index} className="whitespace-pre-line leading-relaxed text-muted-foreground">
                {paragraph}
              </p>
            ))
          ) : (
            <p className="text-muted-foreground">Muy pronto te contaremos nuestra historia.</p>
          )}
          <Button asChild variant="outline">
            <Link href="/productos/catalogo">Ver productos</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
