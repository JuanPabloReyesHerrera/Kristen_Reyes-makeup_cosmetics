export type ProductFormMode = "create" | "edit";

export interface CharacteristicDraft {
  id: string;
  label: string;
  value: string;
}

export interface ImageDraft {
  id: string;
  url: string | null; // null = sin preview local (imagen existente sin miniatura)
  file?: File;
}

export interface ProductFormValues {
  name: string;
  marca: string;
  categoryId: string;
  price: string; // texto mientras se edita, se parsea al enviar
  compareAtPrice: string; // vacío = sin oferta
  costPrice: string; // vacío = sin costo (solo panel)
  count: string;
  description: string;
  details: string;
  isActive: boolean;
  characteristics: CharacteristicDraft[];
  images: ImageDraft[];
}

export interface ProductsFiltersState {
  search: string;
  categoryId: string | "all";
  status: "all" | "active" | "inactive";
}
