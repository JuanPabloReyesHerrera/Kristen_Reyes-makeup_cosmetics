import { uploadPublicImage } from "@/shared/supabase/upload-image";
import type { CategoriesRepository } from "../../core/categories-repository";
import {
  createCategoryAction,
  listCategoriesAction,
  setCategoryActiveAction,
  updateCategoryAction,
} from "./actions";

export const supabaseCategoriesRepository: CategoriesRepository = {
  list: () => listCategoriesAction(),
  create: (input) => createCategoryAction(input),
  update: (id, input) => updateCategoryAction(id, input),
  setActive: (id, isActive) => setCategoryActiveAction(id, isActive),
  uploadImage: (file) => uploadPublicImage(file, "categories"),
};
