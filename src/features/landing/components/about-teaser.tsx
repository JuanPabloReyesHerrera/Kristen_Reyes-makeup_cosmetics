import Image from "next/image";
import Link from "next/link";
import { Button } from "@/shared/ui/button";

interface AboutTeaserProps {
  /** «Sobre mí» de Kristen; se muestra el primer párrafo. */
  text: string;
  image: string;
  name: string;
}

/** Adelanto de «Sobre mí» en la portada. No se muestra si Kristen aún no escribió nada. */
export function AboutTeaser({ text, image, name }: AboutTeaserProps) {
  const first = text.split(/\n\s*\n/).map((p) => p.trim()).find(Boolean);
  if (!first) return null;
  return (
    <div className="grid items-center gap-10 rounded-sm bg-secondary px-6 py-12 text-secondary-foreground md:grid-cols-2 md:gap-16 md:px-14 md:py-16">
      {image && (
        <div className="relative mx-auto aspect-4/5 w-full max-w-sm overflow-hidden rounded-sm bg-muted">
          <Image src={image} alt={name} fill sizes="(min-width: 768px) 40vw, 90vw" className="object-cover" />
        </div>
      )}
      <div className={image ? "space-y-5" : "mx-auto max-w-2xl space-y-5 text-center"}>
        <p className="text-xs font-light uppercase tracking-[0.3em] text-muted-foreground">Sobre mí</p>
        <h2 className="font-heading text-3xl font-light tracking-wide md:text-4xl">{name}</h2>
        <p className="line-clamp-6 whitespace-pre-line leading-relaxed text-muted-foreground">{first}</p>
        <Button asChild variant="outline">
          <Link href="/nosotros">Conoce mi historia</Link>
        </Button>
      </div>
    </div>
  );
}
