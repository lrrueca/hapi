CREATE TYPE "public"."bad_order_status" AS ENUM('reported', 'processing', 'pending', 'rejected', 'cancelled', 'approved');--> statement-breakpoint
CREATE TABLE "bad_order" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"claimer_id" varchar(26) NOT NULL,
	"order_id" varchar(26) NOT NULL,
	"status" "bad_order_status" DEFAULT 'reported' NOT NULL,
	"total" numeric(10, 2) DEFAULT '0' NOT NULL,
	"remarks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"reviewed_at" timestamp with time zone,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "bad_order_item" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"bad_order_id" varchar(26) NOT NULL,
	"product_id" varchar(26) NOT NULL,
	"variation_id" varchar(26) NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"reason" varchar(500),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "bad_order" ADD CONSTRAINT "bad_order_claimer_id_account_id_fk" FOREIGN KEY ("claimer_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order" ADD CONSTRAINT "bad_order_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order_item" ADD CONSTRAINT "bad_order_item_bad_order_id_bad_order_id_fk" FOREIGN KEY ("bad_order_id") REFERENCES "public"."bad_order"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order_item" ADD CONSTRAINT "bad_order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order_item" ADD CONSTRAINT "bad_order_item_variation_id_product_variation_id_fk" FOREIGN KEY ("variation_id") REFERENCES "public"."product_variation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "bad_order_claimer_status_idx" ON "bad_order" USING btree ("claimer_id","status");--> statement-breakpoint
CREATE INDEX "bad_order_order_id_idx" ON "bad_order" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "bad_order_item_bad_order_idx" ON "bad_order_item" USING btree ("bad_order_id");