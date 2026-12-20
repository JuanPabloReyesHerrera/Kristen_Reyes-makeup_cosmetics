"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/shared/ui/button";
import type { Category, AdminProduct } from "@/shared/domain/types";
import type { ProductFormMode, ProductFormValues, ProductsFiltersState } from "../types";
import type { ProductInput, ProductsRepository } from "../core/products-repository";
import { productsRepository } from "../providers";
import { categoriesRepository } from "../../categories/providers";
import type { CategoryInput } from "../../categories/core/categories-repository";
import { ProductsFilters } from "./products-filters";
import { ProductsTable } from "./products-table";
import { ProductFormSheet } from "./product-form-sheet";
import { DeactivateProductDialog } from "./deactivate-product-dialog";
import { DEFAULT_MIN_MARGIN_PERCENT, getMinMargin } from "@/features/profit";

const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "No se pudo guardar. Intenta de nuevo.";

/** Sube las imágenes nuevas (las que tienen `file`) y devuelve todas las URL en orden. */
async function uploadImages(values: ProductFormValues, repository: ProductsRepository) {
  return Promise.all(
    values.images.map((image) =>
      image.file ? repository.uploadImage(image.file) : Promise.resolve(image.url ?? ""),
    ),
  );
}

function toInput(values: ProductFormValues, images: string[]): ProductInput {
  return {
    name: values.name,
    marca: values.marca,
    categoryId: values.categoryId,
    price: Number(values.price),
    compareAtPrice: values.compareAtPrice.trim() ? Number(values.compareAtPrice) : null,
    costPrice: values.costPrice.trim() ? Number(values.costPrice) : null,
    count: Number(values.count) || 0,
    description: values.description,
    details: values.details,
    isActive: values.isActive,
    images: images.filter(Boolean),
    characteristics: values.characteristics
      .filter((c) => c.label.trim() || c.value.trim())
      .map((c) => ({ label: c.label.trim(), value: c.value.trim() })),
  };
}

export function ProductsPage() {
  const repository = productsRepository;
  const [filteredProducts, setFilteredProducts] = useState<AdminProduct[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [actionError, setActionError] = useState<string | null>(null);
  // Se incrementa después de cada escritura para volver a leer la lista.
  const [reloadKey, setReloadKey] = useState(0);
  const [filters, setFilters] = useState<ProductsFiltersState>({
    search: "",
    categoryId: "all",
    status: "all",
  });

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<ProductFormMode>("create");
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  // Cambia en cada apertura para que el formulario se monte de nuevo con
  // sus valores iniciales (en vez de reiniciarlo con un efecto).
  const [formKey, setFormKey] = useState(0);
  const [deactivateTarget, setDeactivateTarget] = useState<AdminProduct | null>(null);
  const [minMargin, setMinMargin] = useState(DEFAULT_MIN_MARGIN_PERCENT);

  // Margen mínimo para los avisos de costo (si falla, queda el de por defecto).
  useEffect(() => {
    getMinMargin().then(setMinMargin, () => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    Promise.all([repository.listCategories(), repository.listBrands()])
      .then(([categoryList, brandList]) => {
        if (cancelled) return;
        setCategories(categoryList);
        setBrands(brandList);
      })
      .catch(() => !cancelled && setActionError("No pudimos cargar las categorías."));
    return () => {
      cancelled = true;
    };
  }, [repository, reloadKey]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([repository.list(filters), repository.list()])
      .then(([filtered, all]) => {
        if (cancelled) return;
        setFilteredProducts(filtered);
        setTotalCount(all.length);
      })
      .catch(() => !cancelled && setActionError("No pudimos cargar los productos."));
    return () => {
      cancelled = true;
    };
  }, [repository, filters, reloadKey]);

  const reload = () => setReloadKey((key) => key + 1);

  const openCreate = () => {
    setSheetMode("create");
    setEditingProduct(null);
    setFormKey((key) => key + 1);
    setSheetOpen(true);
  };

  const openEdit = (product: AdminProduct) => {
    setSheetMode("edit");
    setEditingProduct(product);
    setFormKey((key) => key + 1);
    setSheetOpen(true);
  };

  /** Devuelve el mensaje de error para el formulario, o null si se guardó. */
  const handleSubmit = async (values: ProductFormValues) => {
    try {
      const input = toInput(values, await uploadImages(values, repository));
      if (sheetMode === "edit" && editingProduct) {
        await repository.update(editingProduct.id, input);
      } else {
        await repository.create(input);
      }
      setSheetOpen(false);
      reload();
      return null;
    } catch (error) {
      return errorText(error);
    }
  };

  /** Crea la categoría desde el formulario y refresca la lista para el selector. */
  const handleCreateCategory = async (input: CategoryInput) => {
    const category = await categoriesRepository.create(input);
    setCategories(await repository.listCategories());
    return category;
  };

  const setActive = async (product: AdminProduct, isActive: boolean) => {
    try {
      await repository.setActive(product.id, isActive);
      setActionError(null);
      reload();
    } catch (error) {
      setActionError(errorText(error));
    }
  };

  const handleToggleActive = async (product: AdminProduct) => {
    if (product.isActive) {
      setDeactivateTarget(product);
      return;
    }
    await setActive(product, true);
  };

  const confirmDeactivate = async () => {
    if (!deactivateTarget) return;
    const target = deactivateTarget;
    setDeactivateTarget(null);
    await setActive(target, false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold sm:text-3xl">Productos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {filteredProducts.length} de {totalCount} productos
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-1.5 h-4 w-4" />
          Nuevo producto
        </Button>
      </div>

      {actionError && <p className="text-sm text-destructive">{actionError}</p>}

      <ProductsFilters categories={categories} value={filters} onChange={setFilters} />

      <ProductsTable
        products={filteredProducts}
        categories={categories}
        onEdit={openEdit}
        onToggleActive={handleToggleActive}
        minMarginPercent={minMargin}
      />

      <ProductFormSheet
        key={formKey}
        open={sheetOpen}
        mode={sheetMode}
        product={editingProduct}
        categories={categories}
        brands={brands}
        onOpenChange={setSheetOpen}
        onCreateCategory={handleCreateCategory}
        onSubmit={handleSubmit}
        minMarginPercent={minMargin}
      />

      <DeactivateProductDialog
        product={deactivateTarget}
        onCancel={() => setDeactivateTarget(null)}
        onConfirm={confirmDeactivate}
      />
    </div>
  );
}
