CREATE TABLE "store_settings" (
	"id" text PRIMARY KEY DEFAULT 'main' NOT NULL,
	"order_whatsapp" text DEFAULT '' NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "store_settings" ENABLE ROW LEVEL SECURITY;