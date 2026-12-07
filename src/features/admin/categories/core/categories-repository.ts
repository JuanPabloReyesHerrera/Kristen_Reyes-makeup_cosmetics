import type { Category } from "@/shared/domain/types";

// Contrato de datos de las categorías del panel. Jerarquía de dos niveles:
// principal (parentId null) → subcategoría. Sin `delete`: se desactivan.

export interface CategoryInput {
  name: string;
  parentId: string | null;
  description: string | null;
  /** Foto de la categoría (URL); null = sin foto. */
  cover: string | null;
  isActive: boolean;
}

export interface CategoriesRepository {
  /** Todas, activas e inactivas, ordenadas por nombre. */
  list(): Promise<Category[]>;
  create(input: CategoryInput): Promise<Category>;
  update(id: string, input: CategoryInput): Promise<Category>;
  setActive(id: string, isActive: boolean): Promise<Category>;
  /** Sube una foto y devuelve su URL pública. */
  uploadImage(file: File): Promise<string>;
}

/**
 * Reglas de la jerarquía. Devuelve el mensaje de error o null si es válida.
 * `id` es null al crear.
 */
export function validateCategoryInput(
  id: string | null,
  input: CategoryInput,
  all: Category[],
): string | null {
  if (!input.name.trim()) return "El nombre es obligatorio";
  if (!input.parentId) return null;
  if (input.parentId === id) return "Una categoría no puede ser su propia categoría principal";
  const parent = all.find((c) => c.id === input.parentId);
  if (!parent) return "La categoría principal no existe";
  if (parent.parentId) return "Solo hay dos niveles: elige una categoría principal";
  if (id && all.some((c) => c.parentId === id))
    return "Esta categoría tiene subcategorías: no puede ser subcategoría de otra";
  return null;
}
