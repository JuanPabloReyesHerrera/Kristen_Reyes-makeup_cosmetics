ALTER TABLE "orders" ADD COLUMN "shipping_department" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "shipping_city" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "shipping_neighborhood" text DEFAULT '' NOT NULL;