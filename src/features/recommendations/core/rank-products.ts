import type { Category, Product } from "@/shared/domain/types";

// Orden de «Productos que te pueden interesar» (función pura). Cada producto suma
// puntos por varias señales; con pocos datos mandan la categoría y lo más vendido, y
// a medida que hay pedidos gana peso lo que de verdad se compra junto.

export const WEIGHTS = {
  /** Se compró en el mismo pedido que algo del carrito (la señal más fuerte). */
  boughtTogether: 6,
  /** Misma categoría principal, otra subcategoría: complementa (base → corrector). */
  complement: 2,
  /** Misma subcategoría: es más una alternativa que un complemento. */
  sameCategory: 1,
  /** Popularidad, de 0 a 1 según el más vendido. */
  popularity: 2,
  sameBrand: 0.5,
  /** Pequeña ventaja: desempata, pero no pasa por encima de lo más vendido. */
  onSale: 0.25,
} as const;

/** Productos de una misma categoría antes de dar paso a otras (variedad). */
const MAX_PER_CATEGORY = 2;

/** En cuántos pedidos confirmados salió cada producto junto a algo del carrito. */
export type BoughtTogether = ReadonlyMap<string, number>;

interface RankInput {
  products: Product[];
  categories: Category[];
  cartIds: string[];
  boughtTogether: BoughtTogether;
  limit: number;
}

export function rankProducts({ products, categories, cartIds, boughtTogether, limit }: RankInput): Product[] {
  const inCart = new Set(cartIds);
  const cart = products.filter((p) => inCart.has(p.id));
  const candidates = products.filter((p) => !inCart.has(p.id) && p.isActive && p.count > 0);

  const parents = new Map(categories.map((c) => [c.id, c.parentId]));
  const mainCategory = (id: string) => parents.get(id) ?? id;
  const cartCategories = new Set(cart.map((p) => p.categoryId));
  const cartMains = new Set(cart.map((p) => mainCategory(p.categoryId)));
  const cartBrands = new Set(cart.map((p) => p.marca).filter(Boolean));
  const maxSales = Math.max(1, ...candidates.map((p) => p.saleCount));

  const score = (p: Product) => {
    const together = boughtTogether.get(p.id) ?? 0;
    // n / (n + 2): un solo pedido en común suma poco; varios, mucho, pero sin dispararse.
    let points = WEIGHTS.boughtTogether * (together / (together + 2));
    if (cartCategories.has(p.categoryId)) points += WEIGHTS.sameCategory;
    else if (cartMains.has(mainCategory(p.categoryId))) points += WEIGHTS.complement;
    // Logaritmo: que un producto muy vendido no tape a todos los demás.
    points += WEIGHTS.popularity * (Math.log1p(p.saleCount) / Math.log1p(maxSales));
    if (cartBrands.has(p.marca)) points += WEIGHTS.sameBrand;
    if (p.compareAtPrice !== null && p.compareAtPrice > p.price) points += WEIGHTS.onSale;
    return points;
  };

  const ranked = candidates
    .map((product) => ({ product, points: score(product) }))
    .sort((a, b) => b.points - a.points || b.product.createdAt.localeCompare(a.product.createdAt))
    .map(({ product }) => product);

  // Variedad: primero hasta MAX_PER_CATEGORY de cada categoría; el resto, solo para completar.
  const perCategory = new Map<string, number>();
  const first: Product[] = [];
  const rest: Product[] = [];
  for (const product of ranked) {
    const used = perCategory.get(product.categoryId) ?? 0;
    perCategory.set(product.categoryId, used + 1);
    (used < MAX_PER_CATEGORY ? first : rest).push(product);
  }
  return [...first, ...rest].slice(0, limit);
}
