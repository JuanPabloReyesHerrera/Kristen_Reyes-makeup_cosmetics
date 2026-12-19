import { cache } from "react";
import { getPoliciesAction } from "./actions";

/**
 * Políticas para las páginas y el pie (una consulta por petición). Si la base falla,
 * null: la tienda sigue funcionando y solo se ocultan los enlaces a las políticas.
 */
export const getStorePolicies = cache(() => getPoliciesAction().catch(() => null));
