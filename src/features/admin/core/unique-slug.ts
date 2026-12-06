import { slugify } from "../products/core/products-repository";

/** Slug a partir del nombre; si ya existe, le añade -2, -3… */
export function uniqueSlug(name: string, taken: Set<string>): string {
  const base = slugify(name) || "item";
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}
