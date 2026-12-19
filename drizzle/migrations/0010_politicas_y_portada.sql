CREATE TABLE "store_policies" (
	"id" text PRIMARY KEY DEFAULT 'main' NOT NULL,
	"owner_name" text DEFAULT '' NOT NULL,
	"tax_id" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"payment_text" text DEFAULT '' NOT NULL,
	"payment_qr" text DEFAULT '' NOT NULL,
	"shipping_text" text DEFAULT '' NOT NULL,
	"privacy_text" text DEFAULT '' NOT NULL,
	"terms_text" text DEFAULT '' NOT NULL,
	"returns_text" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "store_policies" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "hero_eyebrow" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "hero_title" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "hero_subtitle" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "store_settings" ADD COLUMN "hero_text" text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Los textos de la portada que estaban fijos en hero.tsx pasan a la base, para que la portada no cambie.
UPDATE "store_settings" SET
  "hero_eyebrow" = 'Professional Makeup',
  "hero_title" = 'Kristen',
  "hero_subtitle" = 'Beauty & Model',
  "hero_text" = 'Especialista certificada en makeup profesional, cosmética de lujo y creación de looks únicos para cada ocasión especial.'
WHERE "id" = 'main';
