"use client";

import { useRecommendations } from "../hooks/use-recommendations";
import { useCart } from "../store/use-cart";
import { RecommendationCard } from "./recommendation-card";

/** «Productos que te pueden interesar». Va dentro del panel: solo consulta cuando se abre. */
export function CartRecommendations() {
  const items = useCart((s) => s.items);
  const add = useCart((s) => s.add);
  const recommendations = useRecommendations(items.map((i) => i.product.id));
  if (!recommendations.length) return null;

  return (
    <section aria-labelledby="cart-recommendations-title" className="space-y-3 border-t border-border py-4">
      <h3 id="cart-recommendations-title" className="font-heading text-base">
        Productos que te pueden interesar
      </h3>
      {/* Fila deslizable que llega hasta los bordes del panel. */}
      <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-1">
        {recommendations.map(({ product, href }) => (
          <RecommendationCard key={product.id} product={product} href={href} onAdd={() => add(product)} />
        ))}
      </ul>
    </section>
  );
}
