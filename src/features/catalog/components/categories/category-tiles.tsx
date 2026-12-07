import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/shared/domain/types";
import { categoryHref } from "../../core/routes";
import { imageSrc } from "../../core/image-src";

interface CategoryTilesProps {
  /** Categorías a mostrar (en la portada, las principales). */
  categories: Category[];
}

/** Mosaico de categorías con su foto y el nombre encima (portada). */
export function CategoryTiles({ categories }: CategoryTilesProps) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
      {categories.map((category) => (
        <li key={category.id}>
          <Link
            href={categoryHref(category.slug)}
            className="group relative isolate flex aspect-4/5 items-end overflow-hidden rounded-sm bg-secondary md:aspect-square"
          >
            {category.cover ? (
              <>
                <Image
                  src={imageSrc(category.cover)}
                  alt=""
                  fill
                  sizes="(min-width: 768px) 33vw, 50vw"
                  className="-z-20 object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-overlay/70 via-overlay/10 to-transparent" />
              </>
            ) : (
              <span
                aria-hidden
                className="absolute inset-0 -z-10 flex items-center justify-center font-heading text-7xl font-light text-muted-foreground/40"
              >
                {category.name.charAt(0)}
              </span>
            )}
            <span
              className={
                category.cover
                  ? "p-4 font-heading text-xl font-light tracking-wide text-on-overlay md:p-6 md:text-2xl"
                  : "p-4 font-heading text-xl font-light tracking-wide text-secondary-foreground md:p-6 md:text-2xl"
              }
            >
              {category.name}
              <span className="block text-xs font-sans uppercase tracking-[0.25em] opacity-80 transition-opacity group-hover:opacity-100">
                Ver productos
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
