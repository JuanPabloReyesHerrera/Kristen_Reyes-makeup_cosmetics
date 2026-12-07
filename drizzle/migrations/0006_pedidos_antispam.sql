ALTER TABLE "orders" ADD COLUMN "client_hash" text;--> statement-breakpoint
CREATE INDEX "orders_client_hash_created_at_idx" ON "orders" USING btree ("client_hash","created_at");--> statement-breakpoint
CREATE INDEX "orders_customer_phone_created_at_idx" ON "orders" USING btree ("customer_phone","created_at");