"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";
import type { CurrencyCode } from "@/shared/domain/types";
import { DEFAULT_CURRENCY, formatMoney } from "./money";

// La moneda sale de «Datos de la tienda». La ponen los layouts de la tienda
// y del panel; los componentes formatean con useFormatPrice().
const CurrencyContext = createContext<CurrencyCode>(DEFAULT_CURRENCY);

export function CurrencyProvider({
  currency,
  children,
}: {
  currency: CurrencyCode;
  children: ReactNode;
}) {
  return <CurrencyContext.Provider value={currency}>{children}</CurrencyContext.Provider>;
}

export const useCurrency = () => useContext(CurrencyContext);

/** Formateador de precios con la moneda de la tienda. */
export function useFormatPrice() {
  const currency = useCurrency();
  return useCallback((value: number) => formatMoney(value, currency), [currency]);
}
