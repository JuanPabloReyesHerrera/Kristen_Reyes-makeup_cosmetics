import { uploadPublicImage } from "@/shared/supabase/upload-image";
import type { ProductsRepository } from "../../core/products-repository";
import {
  createProductAction,
  listBrandsAction,
  listProductCategoriesAction,
  listProductsAction,
  setProductActiveAction,
  updateProductAction,
} from "./actions";

export const supabaseProductsRepository: ProductsRepository = {
  list: (filters) => listProductsAction(filters),
  listCategories: () => listProductCategoriesAction(),
  create: (input) => createProductAction(input),
  update: (id, input) => updateProductAction(id, input),
  setActive: (id, isActive) => setProductActiveAction(id, isActive),
  listBrands: () => listBrandsAction(),
  uploadImage: (file) => uploadPublicImage(file, "products"),
};
