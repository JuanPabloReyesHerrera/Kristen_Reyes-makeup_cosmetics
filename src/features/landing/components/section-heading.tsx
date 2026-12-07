import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  /** Enlace «ver todo» a la derecha (abajo en móvil). */
  href?: string;
  linkLabel?: string;
}

/** Título de sección de la portada. */
export function SectionHeading({ eyebrow, title, href, linkLabel = "Ver todo" }: SectionHeadingProps) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-6 gap-y-3 md:mb-12">
      <div className="space-y-2">
        {eyebrow && (
          <p className="text-xs font-light uppercase tracking-[0.3em] text-muted-foreground">{eyebrow}</p>
        )}
        <h2 className="font-heading text-3xl font-light tracking-wide md:text-5xl">{title}</h2>
      </div>
      {href && (
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 text-sm tracking-wide text-foreground underline-offset-4 hover:underline"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
