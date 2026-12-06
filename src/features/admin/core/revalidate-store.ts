import { revalidatePath } from "next/cache";

/** Tras guardar en el panel: todas las páginas de la tienda vuelven a leer la base. */
export function revalidateStore() {
  revalidatePath("/", "layout");
}
