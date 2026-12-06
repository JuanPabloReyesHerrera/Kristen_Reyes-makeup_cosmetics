"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, Product } from "@/shared/domain/types";
import { cartCount, cartTotal } from "../core/cart-math";

interface CartState {
  items: CartItem[];
  add: (product: Product, qty?: number) => void;
  remove: (productId: string) => void;
  setQuantity: (productId: string, qty: number) => void;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      add: (product, qty = 1) =>
        set(({ items }) => {
          const amount = Math.max(1, Math.floor(qty));
          const exists = items.some((i) => i.product.id === product.id);
          return {
            items: exists
              ? items.map((i) =>
                  i.product.id === product.id
                    ? { ...i, quantity: i.quantity + amount }
                    : i,
                )
              : [...items, { product, quantity: amount }],
          };
        }),
      remove: (productId) =>
        set(({ items }) => ({
          items: items.filter((i) => i.product.id !== productId),
        })),
      setQuantity: (productId, qty) =>
        set(({ items }) => ({
          items:
            qty < 1
              ? items.filter((i) => i.product.id !== productId)
              : items.map((i) =>
                  i.product.id === productId
                    ? { ...i, quantity: Math.floor(qty) }
                    : i,
                ),
        })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "cart",
      version: 1,
      partialize: ({ items }) => ({ items }),
    },
  ),
);

// Selectores: el total y el contador se calculan, no se guardan.
export const selectTotal = (s: CartState) => cartTotal(s.items);
export const selectCount = (s: CartState) => cartCount(s.items);
