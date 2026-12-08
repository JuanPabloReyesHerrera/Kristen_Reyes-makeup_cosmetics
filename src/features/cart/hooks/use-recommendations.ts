"use client";

import { useEffect, useState } from "react";
import { getRecommendations, type Recommendation } from "@/features/recommendations";

const VISIBLE = 6;
// Se piden de más para que, al agregar uno, entre otro sin esperar al servidor.
const REQUESTED = 10;

/** Sugerencias para el carrito. Se vuelven a pedir cuando cambian los productos, no las cantidades. */
export function useRecommendations(productIds: string[]): Recommendation[] {
  const [list, setList] = useState<Recommendation[]>([]);
  const key = [...productIds].sort().join(",");

  useEffect(() => {
    let cancelled = false;
    getRecommendations(key ? key.split(",") : [], REQUESTED)
      .then((next) => !cancelled && setList(next))
      .catch(() => {}); // sin sugerencias el carrito funciona igual
    return () => {
      cancelled = true;
    };
  }, [key]);

  return list.filter((r) => !productIds.includes(r.product.id)).slice(0, VISIBLE);
}
