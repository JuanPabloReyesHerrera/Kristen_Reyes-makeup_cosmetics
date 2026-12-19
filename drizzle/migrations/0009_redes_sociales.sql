ALTER TABLE "store_settings" ADD COLUMN "social_links" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
-- El Instagram que estaba fijo en site.config.ts pasa a la base, para que no desaparezca de la tienda.
UPDATE "store_settings" SET "social_links" = '[{"platform":"instagram","url":"https://www.instagram.com/kristenreyes_","isPrimary":true}]'::jsonb WHERE "id" = 'main';
