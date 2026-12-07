import { cache } from "react";
import { getStoreSettingsAction } from "./actions";
import { resolveBrand } from "../core/brand";

// Lecturas del servidor (layouts, páginas, metadata). `cache` hace una sola
// consulta por petición aunque la pidan el layout, la metadata y la página.

export const getStoreSettings = cache(getStoreSettingsAction);

/** Marca resuelta; si la base falla, la de siempre (la tienda nunca se queda sin nombre). */
export const getStoreBrand = cache(async () =>
  resolveBrand(await getStoreSettings().catch(() => null)),
);
