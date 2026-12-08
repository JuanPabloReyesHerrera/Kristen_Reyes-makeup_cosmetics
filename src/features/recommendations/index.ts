// API pública de recommendations: productos sugeridos según el carrito.
export { recommendAction as getRecommendations } from "./providers/actions";
export type { Recommendation } from "./providers/actions";
export { rankProducts, WEIGHTS } from "./core/rank-products";
export type { BoughtTogether } from "./core/rank-products";
