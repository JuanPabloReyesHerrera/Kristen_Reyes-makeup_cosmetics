import type { Category } from "@/shared/domain/types";

export interface CategoryTreeItem {
  category: Category;
  depth: 0 | 1;
}

const byName = (a: Category, b: Category) => a.name.localeCompare(b.name, "es");

/** Principales por nombre, cada una seguida de sus subcategorías. */
export function sortAsTree(categories: Category[]): CategoryTreeItem[] {
  const ids = new Set(categories.map((c) => c.id));
  // Una subcategoría cuyo padre no está en la lista se muestra como principal.
  const roots = categories.filter((c) => !c.parentId || !ids.has(c.parentId)).sort(byName);
  return roots.flatMap((root) => [
    { category: root, depth: 0 as const },
    ...categories
      .filter((c) => c.parentId === root.id)
      .sort(byName)
      .map((child) => ({ category: child, depth: 1 as const })),
  ]);
}

/** «Maquillaje › Labios» para subcategorías; el nombre solo para principales. */
export function categoryLabel(category: Category, all: Category[]): string {
  const parent = category.parentId ? all.find((c) => c.id === category.parentId) : null;
  return parent ? `${parent.name} › ${category.name}` : category.name;
}
