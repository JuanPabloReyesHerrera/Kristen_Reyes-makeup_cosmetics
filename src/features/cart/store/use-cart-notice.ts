"use client";

import { create } from "zustand";
import type { Product } from "@/shared/domain/types";

/** Último producto agregado, para el aviso «Agregado al carrito». No se guarda en el navegador. */
export interface CartNotice {
  /** Cambia en cada aviso, para reiniciar la animación y el temporizador. */
  id: number;
  name: string;
  image: string | null;
  quantity: number;
}

interface CartNoticeState {
  notice: CartNotice | null;
  show: (product: Product, quantity: number) => void;
  dismiss: () => void;
}

let nextId = 1;

export const useCartNotice = create<CartNoticeState>()((set) => ({
  notice: null,
  show: (product, quantity) =>
    set({
      notice: { id: nextId++, name: product.name, image: product.cover || null, quantity },
    }),
  dismiss: () => set({ notice: null }),
}));
