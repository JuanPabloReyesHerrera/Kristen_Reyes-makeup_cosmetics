"use server";

import { createAdminClient, PRODUCT_IMAGES_BUCKET } from "./admin";
import { requireAdmin } from "./require-admin";
import type { ImageFolder } from "./storage";

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const FOLDERS: ImageFolder[] = ["products", "categories", "hero", "about", "brand", "payments"];

export interface ImageUploadTicket {
  path: string;
  token: string;
  publicUrl: string;
}

/**
 * Prepara la subida de una imagen del panel: devuelve una URL firmada de un
 * solo uso. El archivo viaja del navegador a Storage sin pasar por el servidor
 * (así no choca con el límite de tamaño de las Server Actions). Exige admin.
 */
export async function createImageUploadAction(
  contentType: string,
  folder: ImageFolder,
): Promise<ImageUploadTicket> {
  await requireAdmin();
  const extension = EXTENSIONS[contentType];
  if (!extension) throw new Error("Formato no admitido: usa JPG, PNG, WebP, AVIF o GIF");
  if (!FOLDERS.includes(folder)) throw new Error("Carpeta no válida");

  const storage = createAdminClient().storage.from(PRODUCT_IMAGES_BUCKET);
  const path = `${folder}/${crypto.randomUUID()}.${extension}`;
  const { data, error } = await storage.createSignedUploadUrl(path);
  if (error || !data) throw new Error("No se pudo preparar la subida de la imagen");
  return {
    path: data.path,
    token: data.token,
    publicUrl: storage.getPublicUrl(data.path).data.publicUrl,
  };
}
