-- Bucket público para las imágenes de productos.
-- Lectura pública (las URL se muestran en la tienda); las subidas las firma
-- el servidor con la secret key (createImageUploadAction), así que no hacen
-- falta políticas de escritura para usuarios. Límite: 5 MB, solo imágenes.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'product-images',
  'product-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']
)
ON CONFLICT (id) DO NOTHING;
