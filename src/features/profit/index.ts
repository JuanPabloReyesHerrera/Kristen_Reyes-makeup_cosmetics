// API pública de profit: margen y avisos de precio frente al costo (solo panel).
export {
  DEFAULT_MIN_MARGIN_PERCENT,
  formatPercent,
  marginPercent,
  priceWarning,
  unitProfit,
  validateMinMargin,
} from "./core/margin";
export type { PriceWarning } from "./core/margin";
export {
  getMinMarginAction as getMinMargin,
  saveMinMarginAction as saveMinMargin,
} from "./providers/actions";
export { MinMarginForm } from "./components/min-margin-form";
export { PriceWarningText } from "./components/price-warning-text";
export { MarginLabel } from "./components/margin-label";
