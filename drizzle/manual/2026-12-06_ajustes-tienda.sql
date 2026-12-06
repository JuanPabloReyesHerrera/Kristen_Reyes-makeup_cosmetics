-- Datos de la tienda: moneda y fotos de portada. Solo añade. Idempotente.
ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "currency" text NOT NULL DEFAULT 'BOB';
ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "hero_images" text[] NOT NULL DEFAULT '{}';
