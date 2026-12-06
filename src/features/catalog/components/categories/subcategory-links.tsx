import Link from "next/link";
import type { Category } from "@/shared/domain/types";
import { cn } from "@/shared/lib/utils";
import { categoryHref } from "../../core/routes";

interface SubcategoryLinksProps {
  category: Category;
  categories: Category[];
}

/** En la página de una categoría: «Todo» + sus subcategorías (o las hermanas si es sub). */
export function SubcategoryLinks({ category, categories }: SubcategoryLinksProps) {
  const root = category.parentId ? categories.find((c) => c.id === category.parentId) : category;
  if (!root) return null;
  const children = categories
    .filter((c) => c.parentId === root.id)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  if (!children.length) return null;

  const items = [{ ...root, name: `Todo ${root.name}` }, ...children];
  return (
    <nav aria-label="Subcategorías" className="mb-8 flex flex-wrap justify-center gap-2">
      {items.map((item) => (
        <Link
          key={item.id}
          href={categoryHref(item.slug)}
          aria-current={item.id === category.id ? "page" : undefined}
          className={cn(
            "rounded-full border px-4 py-1.5 text-sm transition-colors",
            item.id === category.id
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border hover:border-primary hover:text-primary",
          )}
        >
          {item.name}
        </Link>
      ))}
    </nav>
  );
}
