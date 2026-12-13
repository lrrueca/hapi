CREATE TYPE "public"."order_status" AS ENUM('processing', 'pending', 'cancelled', 'for-delivery', 'in-transit', 'delivered', 'to-receive', 'received');--> statement-breakpoint
CREATE TABLE "order" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"account_id" varchar(26) NOT NULL,
	"order_date" date NOT NULL,
	"order_status" "order_status" DEFAULT 'pending' NOT NULL,
	"deduction" numeric(10, 2) DEFAULT '0' NOT NULL,
	"discount" numeric(10, 2) DEFAULT '0' NOT NULL,
	"charges" numeric(10, 2) DEFAULT '0' NOT NULL,
	"total" numeric(10, 2) DEFAULT '0' NOT NULL,
	"remarks" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"delivery_date" date,
	"date_delivered" timestamp with time zone,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "order_item" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"order_id" varchar(26) NOT NULL,
	"product_id" varchar(26) NOT NULL,
	"variation_id" varchar(26) NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_variation_id_product_variation_id_fk" FOREIGN KEY ("variation_id") REFERENCES "public"."product_variation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "order_account_status_idx" ON "order" USING btree ("account_id","order_status");--> statement-breakpoint
CREATE INDEX "order_order_date_idx" ON "order" USING btree ("order_date");--> statement-breakpoint
CREATE INDEX "order_item_order_idx" ON "order_item" USING btree ("order_id");