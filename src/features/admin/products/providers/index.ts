import { dataProvider } from "@/shared/config/data-provider";
import { createSimulatedProductsRepository } from "./simulated/simulated-products-repository";
import { supabaseProductsRepository } from "./supabase/supabase-products-repository";

// Proveedor activo del admin de productos, según NEXT_PUBLIC_DATA_PROVIDER.
export const productsRepository =
  dataProvider === "supabase" ? supabaseProductsRepository : createSimulatedProductsRepository();
