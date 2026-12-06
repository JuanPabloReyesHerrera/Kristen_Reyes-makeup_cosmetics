import type { CatalogRepository } from "../../core/catalog-repository";
import {
  getCatalogCategoryBySlugAction,
  getCatalogProductBySlugAction,
  listCatalogCategoriesAction,
  listCatalogProductsAction,
  listCatalogRelatedAction,
} from "./actions";

export const supabaseCatalogRepository: CatalogRepository = {
  listCategories: () => listCatalogCategoriesAction(),
  listProducts: (filters, pagination) => listCatalogProductsAction(filters, pagination),
  getProductBySlug: (slug) => getCatalogProductBySlugAction(slug),
  listRelated: (product, limit) => listCatalogRelatedAction(product.id, product.categoryId, limit),
  getCategoryBySlug: (slug) => getCatalogCategoryBySlugAction(slug),
};
