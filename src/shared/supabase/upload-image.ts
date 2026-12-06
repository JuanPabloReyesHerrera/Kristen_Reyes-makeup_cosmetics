import { createClient } from "./client";
import { createImageUploadAction } from "./storage-actions";
import { MAX_IMAGE_BYTES, PRODUCT_IMAGES_BUCKET, type ImageFolder } from "./storage";

/** Sube una imagen desde el navegador al bucket público y devuelve su URL. Solo admin. */
export async function uploadPublicImage(file: File, folder: ImageFolder): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) throw new Error(`«${file.name}» pesa más de 5 MB`);
  const ticket = await createImageUploadAction(file.type, folder);
  const { error } = await createClient()
    .storage.from(PRODUCT_IMAGES_BUCKET)
    .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
  if (error) throw new Error("No se pudo subir la imagen");
  return ticket.publicUrl;
}
