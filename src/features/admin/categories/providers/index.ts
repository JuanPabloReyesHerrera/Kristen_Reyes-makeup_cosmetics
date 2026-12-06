import { dataProvider } from "@/shared/config/data-provider";
import { simulatedCategoriesRepository } from "./simulated/simulated-categories-repository";
import { supabaseCategoriesRepository } from "./supabase/supabase-categories-repository";

// Proveedor activo según NEXT_PUBLIC_DATA_PROVIDER.
export const categoriesRepository =
  dataProvider === "supabase" ? supabaseCategoriesRepository : simulatedCategoriesRepository;
