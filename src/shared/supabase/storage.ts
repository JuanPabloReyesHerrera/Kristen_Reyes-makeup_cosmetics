// Constantes de Storage que sirven en cliente y servidor.

/** Bucket público de Storage donde van las imágenes de la tienda. */
export const PRODUCT_IMAGES_BUCKET = "product-images";

/** Carpetas del bucket: fotos de productos, fondo de la portada y «Sobre mí». */
export type ImageFolder = "products" | "categories" | "hero" | "about" | "brand";

/** Igual que file_size_limit del bucket (drizzle/migrations/0001_…). */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
