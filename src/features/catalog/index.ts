// API pública de catalog.
export { ProductCarousel } from "./components/product-carousel";
export { ProductStoryRow } from "./components/story-row/product-story-row";
export { MOCK_PRODUCTS, MOCK_CATEGORIES } from "./core/sample-products";
export { CatalogPage } from "./components/catalog-page/catalog-page";
export { ProductGrid } from "./components/catalog-page/product-grid";
export { ProductDetail } from "./components/product-detail/product-detail";
export { CategoryTiles } from "./components/categories/category-tiles";
export { CategoriesOverview } from "./components/categories/categories-overview";
export { SubcategoryLinks } from "./components/categories/subcategory-links";
export { productHref, categoryHref } from "./core/routes";
export { isOnSale } from "./core/catalog-repository";
export { useCatalog } from "./hooks/use-catalog";
export { catalogRepository } from "./providers";
export { createSimulatedCatalogRepository } from "./providers/simulated/catalog-repository";
export type {
  CatalogRepository,
  CatalogFilters,
  CatalogPagination,
  CatalogOrder,
  CatalogProductsPage,
} from "./core/catalog-repository";
