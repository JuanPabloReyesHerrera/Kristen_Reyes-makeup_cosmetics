"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** `false` en el servidor y en la hidratación; `true` en el cliente después. Evita el desajuste de `persist`. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
