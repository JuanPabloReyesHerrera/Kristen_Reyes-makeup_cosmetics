ALTER TABLE "store_settings" ADD COLUMN "currency" text DEFAULT 'BOB' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "hero_images" text[] DEFAULT '{}' NOT NULL;