-- Ofertas (precio anterior) y «Sobre mí» editable. Autorizado por Juan Pablo el 2026-12-06.
-- Solo añade. Idempotente.
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "compare_at_price" numeric(10, 2);
ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "about_text" text NOT NULL DEFAULT '';
ALTER TABLE "store_settings" ADD COLUMN IF NOT EXISTS "about_image" text NOT NULL DEFAULT '';
