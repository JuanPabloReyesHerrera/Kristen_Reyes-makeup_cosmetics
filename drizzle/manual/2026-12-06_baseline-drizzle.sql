-- 2026-12-06 · Línea base: deja la base de producción igual a drizzle/migrations
-- (opción B de docs/AUDITORIA-BASE.md, autorizada por Juan Pablo).
-- No toca filas de datos. Desde aquí los cambios de esquema van por
-- `pnpm db:generate` + `pnpm db:migrate`, y este directorio queda como historial.

-- 1. FKs con el nombre que usa Drizzle (antes se habían creado a mano con otro nombre)
ALTER TABLE "customers" RENAME CONSTRAINT "customers_id_auth_users_fk" TO "customers_id_users_id_fk";
ALTER TABLE "order_items" RENAME CONSTRAINT "order_items_order_id_fk" TO "order_items_order_id_orders_id_fk";
ALTER TABLE "order_items" RENAME CONSTRAINT "order_items_product_id_fk" TO "order_items_product_id_products_id_fk";
ALTER TABLE "orders" RENAME CONSTRAINT "orders_customer_id_fk" TO "orders_customer_id_customers_id_fk";
ALTER TABLE "products" RENAME CONSTRAINT "products_category_id_fk" TO "products_category_id_categories_id_fk";

-- 2. Índices exactamente como los crean las migraciones
DROP INDEX "products_sale_count_idx";
CREATE INDEX "products_sale_count_idx" ON "products" USING btree ("sale_count");
DROP INDEX "orders_created_at_idx";
CREATE INDEX "orders_created_at_idx" ON "orders" USING btree ("created_at" DESC NULLS LAST);

-- 3. Políticas RLS de un diseño anterior. La app no usa la API REST de las tablas
--    (entra por Drizzle como postgres, que no pasa por RLS): con RLS activado y sin
--    políticas, la API REST pública queda cerrada, como dice schema.ts.
DROP POLICY "customers_select_own" ON "customers";
DROP POLICY "customers_insert_own" ON "customers";
DROP POLICY "customers_update_own" ON "customers";
DROP POLICY "customers_select_own_orders" ON "orders";
DROP POLICY "customers_insert_own_orders" ON "orders";
DROP POLICY "customers_select_own_order_items" ON "order_items";
DROP POLICY "customers_insert_own_order_items" ON "order_items";
DROP POLICY "public_read_categories" ON "categories";
DROP POLICY "public_read_active_products" ON "products";
DROP POLICY "public_read_product_characteristics" ON "product_characteristics";

-- 4. Registro de migraciones de Drizzle: 0000–0005 ya están reflejadas en la base
CREATE SCHEMA IF NOT EXISTS "drizzle";
CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
);
INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at") VALUES
  ('9fd06c929f5d5c2ffbfe16560dc1225b9a5b18493b5efe82cc620388de748a7e', 1796500821532), -- 0000_init
  ('e5dd66808c66f976105858263eec5c96440729780442df3e9bd8715f044067fe', 1796500825749), -- 0001_storage_product_images
  ('7387184c8c93df846cbc9eb256cee66412b7308fd7cddaf0693aff2f36c844ac', 1796544691128), -- 0002_store_settings
  ('4ebcb57e776366a3c88c465b6d89eb2107e595855d27c33679a3724531dd3e6a', 1796548696756), -- 0003_store_settings_currency_hero
  ('dcb8cacd228100f3095012fcdc4cb87abf0b155fe8866aeb262d0f85771192c5', 1796589787262), -- 0004_pedidos_detalles
  ('de5210df0e08c1b3ab4247b2ea7f3d4026949009661b1a3f65212e8dec8608f8', 1796589802170); -- 0005_triggers_stock
