-- Aplicado a mano el 2026-12-06 (autorizado por Juan Pablo) en lugar de `drizzle-kit push`.
-- Motivo: la base ya tenía políticas RLS, trigger de updated_at y FKs con otros
-- nombres que no están en src/shared/db/schema.ts; push habría intentado borrarlos.
-- Solo añade: no borra ni cambia nada existente. Idempotente.

-- Marca del producto (texto libre)
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "marca" text NOT NULL DEFAULT '';

-- Jerarquía de categorías (dos niveles) y desactivación
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "parent_id" uuid;
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "is_active" boolean NOT NULL DEFAULT true;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'categories_parent_id_categories_id_fk') THEN
    ALTER TABLE "categories" ADD CONSTRAINT "categories_parent_id_categories_id_fk"
      FOREIGN KEY ("parent_id") REFERENCES "public"."categories"("id");
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS "categories_parent_id_idx" ON "categories" USING btree ("parent_id");

-- Datos de la tienda que edita Kristen (WhatsApp de pedidos)
CREATE TABLE IF NOT EXISTS "store_settings" (
  "id" text PRIMARY KEY DEFAULT 'main' NOT NULL,
  "order_whatsapp" text DEFAULT '' NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
ALTER TABLE "store_settings" ENABLE ROW LEVEL SECURITY;

-- Bucket público para imágenes de productos (5 MB, solo imágenes)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 5242880,
        ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif'])
ON CONFLICT (id) DO NOTHING;
