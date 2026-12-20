ALTER TABLE "order_items" ADD COLUMN "unit_cost" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "cost_price" numeric(10, 2);--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "min_margin_percent" integer DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_cost_price_check" CHECK ("products"."cost_price" IS NULL OR "products"."cost_price" >= 0);