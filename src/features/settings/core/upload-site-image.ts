import { dataProvider } from "@/shared/config/data-provider";
import { uploadPublicImage } from "@/shared/supabase/upload-image";
import type { ImageFolder } from "@/shared/supabase/storage";

const toDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("No se pudo leer la imagen"));
    reader.readAsDataURL(file);
  });

/**
 * Sube una foto de los datos de la tienda (portada o «Sobre mí») y devuelve su URL.
 * Con datos simulados no hay Storage: se guarda como data URL (solo para
 * maquetar; usa fotos livianas).
 */
export function uploadSiteImage(file: File, folder: Extract<ImageFolder, "hero" | "about" | "brand">): Promise<string> {
  return dataProvider === "supabase" ? uploadPublicImage(file, folder) : toDataUrl(file);
}
