"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { Switch } from "@/shared/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/shared/ui/sheet";
import type { Category, AdminProduct } from "@/shared/domain/types";
import type { ProductFormMode, ProductFormValues } from "../types";
import { categoryLabel, sortAsTree } from "../../categories/core/category-tree";
import type { CategoryInput } from "../../categories/core/categories-repository";
import { InlineCategoryCreator } from "../../categories/components/inline-category-creator";
import { useCurrency } from "@/shared/lib/currency-context";
import { discountPercent } from "@/shared/lib/money";
import { PriceWarningText } from "@/features/profit";
import { ProductImageUploader } from "./product-image-uploader";
import { ProductCharacteristicsEditor } from "./product-characteristics-editor";

interface ProductFormSheetProps {
  open: boolean;
  mode: ProductFormMode;
  product: AdminProduct | null;
  categories: Category[];
  /** Marcas ya usadas, para autocompletar. */
  brands: string[];
  onOpenChange: (open: boolean) => void;
  /** Devuelve el mensaje de error, o null si se guardó. */
  onSubmit: (values: ProductFormValues) => Promise<string | null>;
  /** Crea una categoría desde el formulario y devuelve la nueva. */
  onCreateCategory: (input: CategoryInput) => Promise<Category>;
  /** Margen mínimo (%) para el aviso del costo. */
  minMarginPercent: number;
}

function emptyValues(): ProductFormValues {
  return {
    name: "",
    marca: "",
    categoryId: "",
    price: "",
    compareAtPrice: "",
    costPrice: "",
    count: "",
    description: "",
    details: "",
    isActive: true,
    characteristics: [],
    images: [],
  };
}

function valuesFromProduct(product: AdminProduct): ProductFormValues {
  return {
    name: product.name,
    marca: product.marca,
    categoryId: product.categoryId,
    price: String(product.price),
    compareAtPrice: product.compareAtPrice === null ? "" : String(product.compareAtPrice),
    costPrice: product.costPrice === null ? "" : String(product.costPrice),
    count: String(product.count),
    description: product.description,
    details: product.details,
    isActive: product.isActive,
    characteristics: product.characteristics.map((item, index) => ({
      id: `existing-char-${index}`,
      label: item.label,
      value: item.value,
    })),
    images: product.images.map((url, index) => ({
      id: `existing-${index}`,
      url: url || null,
    })),
  };
}

export function ProductFormSheet({
  open,
  mode,
  product,
  categories,
  brands,
  onOpenChange,
  onSubmit,
  onCreateCategory,
  minMarginPercent,
}: ProductFormSheetProps) {
  // El padre cambia la `key` en cada apertura: el formulario se monta de
  // nuevo y toma aquí sus valores iniciales (sin efecto de reinicio).
  const [values, setValues] = useState<ProductFormValues>(() =>
    product ? valuesFromProduct(product) : emptyValues()
  );
  const [errors, setErrors] = useState<
    Partial<Record<"name" | "price" | "compareAtPrice" | "costPrice" | "categoryId" | "form", string>>
  >({});
  const [saving, setSaving] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const currency = useCurrency();
  const discount = discountPercent(Number(values.price), Number(values.compareAtPrice));
  const discountHint = discount ? `En oferta: −${discount}% (sale en «Ofertas»)` : null;

  // Activas, más la actual del producto aunque esté inactiva.
  const categoryOptions = sortAsTree(
    categories.filter((c) => c.isActive || c.id === values.categoryId),
  );

  const update = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    // Al corregir un campo se quita su aviso.
    setErrors((current) => (key in current ? { ...current, [key]: undefined } : current));
  };

  const handleSubmit = async () => {
    const nextErrors: typeof errors = {};
    if (!values.name.trim()) nextErrors.name = "El nombre es obligatorio";
    if (!values.price || Number(values.price) <= 0)
      nextErrors.price = "Ingresa un precio válido";
    if (!values.categoryId) nextErrors.categoryId = "Elige una categoría";
    if (values.compareAtPrice.trim() && Number(values.compareAtPrice) <= Number(values.price))
      nextErrors.compareAtPrice = "Debe ser mayor que el precio (o déjalo vacío)";
    if (values.costPrice.trim() && !(Number(values.costPrice) >= 0))
      nextErrors.costPrice = "Ingresa un costo válido (o déjalo vacío)";

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    const error = await onSubmit(values);
    setSaving(false);
    setErrors(error ? { form: error } : {});
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="font-heading text-xl">
            {mode === "edit" ? "Editar producto" : "Nuevo producto"}
          </SheetTitle>
          <SheetDescription>
            {mode === "edit"
              ? "Actualiza la información del producto."
              : "Completa los datos para publicarlo en la tienda."}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-4">
          <div>
            <Label htmlFor="product-name" className="mb-1.5 block">
              Nombre
            </Label>
            <Input
              id="product-name"
              value={values.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Ej: Labial Mate Terracota"
            />
            {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name}</p>}
          </div>

          <div>
            <Label htmlFor="product-marca" className="mb-1.5 block">
              Marca
            </Label>
            <Input
              id="product-marca"
              list="product-marca-options"
              value={values.marca}
              onChange={(e) => update("marca", e.target.value)}
              placeholder="Ej: Kristen Pro (opcional)"
              autoComplete="off"
            />
            {/* Las marcas ya usadas aparecen como sugerencias al escribir. */}
            <datalist id="product-marca-options">
              {brands.map((brand) => (
                <option key={brand} value={brand} />
              ))}
            </datalist>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <Label>Categoría</Label>
              {!creatingCategory && (
                <button
                  type="button"
                  className="text-xs text-primary hover:underline"
                  onClick={() => setCreatingCategory(true)}
                >
                  + Nueva categoría
                </button>
              )}
            </div>
            <Select value={values.categoryId} onValueChange={(v) => update("categoryId", v)}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Elige una categoría" />
              </SelectTrigger>
              <SelectContent>
                {categoryOptions.map(({ category }) => (
                  <SelectItem key={category.id} value={category.id}>
                    {categoryLabel(category, categories)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-destructive">{errors.categoryId}</p>
            )}
            {creatingCategory && (
              <InlineCategoryCreator
                categories={categories}
                onCreate={onCreateCategory}
                onCreated={(category) => {
                  update("categoryId", category.id);
                  setCreatingCategory(false);
                }}
                onCancel={() => setCreatingCategory(false)}
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="product-price" className="mb-1.5 block">
                Precio ({currency})
              </Label>
              <Input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                inputMode="decimal"
                value={values.price}
                onChange={(e) => update("price", e.target.value)}
                placeholder="120"
              />
              {errors.price && (
                <p className="mt-1 text-xs text-destructive">{errors.price}</p>
              )}
            </div>
            <div>
              <Label htmlFor="product-count" className="mb-1.5 block">
                Stock
              </Label>
              <Input
                id="product-count"
                type="number"
                min="0"
                value={values.count}
                onChange={(e) => update("count", e.target.value)}
                placeholder="24"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="product-compare-price" className="mb-1.5 block">
              Precio anterior ({currency}, opcional)
            </Label>
            <Input
              id="product-compare-price"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={values.compareAtPrice}
              onChange={(e) => update("compareAtPrice", e.target.value)}
              placeholder="Vacío = sin oferta"
            />
            {errors.compareAtPrice ? (
              <p className="mt-1 text-xs text-destructive">{errors.compareAtPrice}</p>
            ) : (
              discountHint && <p className="mt-1 text-xs text-success">{discountHint}</p>
            )}
          </div>

          <div>
            <Label htmlFor="product-cost" className="mb-1.5 block">
              Costo ({currency}, opcional · solo lo ves tú)
            </Label>
            <Input
              id="product-cost"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              value={values.costPrice}
              onChange={(e) => update("costPrice", e.target.value)}
              placeholder="Lo que te costó cada unidad"
            />
            {errors.costPrice ? (
              <p className="mt-1 text-xs text-destructive">{errors.costPrice}</p>
            ) : (
              values.costPrice.trim() && Number(values.price) > 0 && (
                <PriceWarningText
                  price={Number(values.price)}
                  cost={Number(values.costPrice)}
                  minMarginPercent={minMarginPercent}
                />
              )
            )}
          </div>

          <div>
            <Label htmlFor="product-description" className="mb-1.5 block">
              Descripción
            </Label>
            <Textarea
              id="product-description"
              rows={4}
              value={values.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Describe el producto..."
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Texto corto: sale en las tarjetas y arriba en la página del producto.
            </p>
          </div>

          <div>
            <Label htmlFor="product-details" className="mb-1.5 block">
              Descripción detallada (opcional)
            </Label>
            <Textarea
              id="product-details"
              rows={8}
              value={values.details}
              onChange={(e) => update("details", e.target.value)}
              placeholder="Modo de uso, ingredientes, tonos, beneficios... Deja una línea en blanco entre párrafos."
            />
          </div>

          <ProductImageUploader
            images={values.images}
            onChange={(images) => update("images", images)}
          />

          <ProductCharacteristicsEditor
            items={values.characteristics}
            onChange={(characteristics) => update("characteristics", characteristics)}
          />

          <div className="flex items-center justify-between rounded-lg border border-border p-3">
            <div>
              <p className="text-sm font-medium">Producto activo</p>
              <p className="text-xs text-muted-foreground">
                Visible en la tienda para tus clientas
              </p>
            </div>
            <Switch
              checked={values.isActive}
              onCheckedChange={(checked) => update("isActive", checked)}
            />
          </div>
          {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}
        </div>

        <SheetFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={saving}>
            {saving ? "Guardando…" : mode === "edit" ? "Guardar cambios" : "Crear producto"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
