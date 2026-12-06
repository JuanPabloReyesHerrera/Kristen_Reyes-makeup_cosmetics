import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/shared/domain/types";
import { categoryHref } from "../../core/routes";
import { imageSrc } from "../../core/image-src";

interface CategoriesOverviewProps {
  categories: Category[];
}

const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, "es");

/** Todas las categorías principales con sus subcategorías (página /productos). */
export function CategoriesOverview({ categories }: CategoriesOverviewProps) {
  const roots = categories.filter((c) => !c.parentId).sort(byName);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-16 md:px-8 md:py-24">
      <header className="mb-12 space-y-2 text-center">
        <h1 className="font-heading text-4xl font-light tracking-wide md:text-6xl">Productos</h1>
        <p className="text-sm font-light uppercase tracking-widest text-muted-foreground">
          Explora por categoría
        </p>
      </header>

      {roots.length === 0 ? (
        <p className="text-center text-muted-foreground">Pronto habrá productos aquí.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {roots.map((root) => {
            const children = categories.filter((c) => c.parentId === root.id).sort(byName);
            return (
              <li key={root.id} className="overflow-hidden rounded-sm border border-border bg-card">
                <Link href={categoryHref(root.slug)} className="group block">
                  <div className="relative aspect-4/3 bg-muted">
                    {root.cover ? (
                      <Image
                        src={imageSrc(root.cover)}
                        alt={root.name}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-heading text-5xl font-light text-muted-foreground">
                        {root.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1 p-4">
                    <h2 className="font-heading text-xl font-light tracking-wide group-hover:underline underline-offset-4">
                      {root.name}
                    </h2>
                    {root.description && (
                      <p className="line-clamp-2 text-sm text-muted-foreground">{root.description}</p>
                    )}
                  </div>
                </Link>
                {children.length > 0 && (
                  <ul className="flex flex-wrap gap-2 px-4 pb-4">
                    {children.map((child) => (
                      <li key={child.id}>
                        <Link
                          href={categoryHref(child.slug)}
                          className="inline-block rounded-full border border-border px-3 py-1 text-xs hover:border-primary hover:text-primary"
                        >
                          {child.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
