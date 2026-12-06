"use client";

import { createContext, useContext, type ReactNode } from "react";

// Número que recibe los pedidos. Lo pone el layout de la tienda con los datos
// que Kristen guarda en el panel (ya no es una variable de entorno).
const OrderPhoneContext = createContext("");

export function OrderPhoneProvider({ phone, children }: { phone: string; children: ReactNode }) {
  return <OrderPhoneContext.Provider value={phone}>{children}</OrderPhoneContext.Provider>;
}

export const useOrderPhone = () => useContext(OrderPhoneContext);
