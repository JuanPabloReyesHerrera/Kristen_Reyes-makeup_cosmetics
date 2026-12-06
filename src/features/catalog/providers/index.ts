import { dataProvider } from "@/shared/config/data-provider";
import { simulatedCatalogRepository } from "./simulated/catalog-repository";
import { supabaseCatalogRepository } from "./supabase/supabase-catalog-repository";

// Proveedor activo del catálogo, según NEXT_PUBLIC_DATA_PROVIDER.
export const catalogRepository =
  dataProvider === "supabase" ? supabaseCatalogRepository : simulatedCatalogRepository;
