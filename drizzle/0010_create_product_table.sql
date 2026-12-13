CREATE TABLE "product" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"name" varchar(100) NOT NULL,
	"description" varchar(1000),
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"brand" varchar(100),
	"currency" varchar(3) DEFAULT 'PHP' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "product_variation" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"product_id" varchar(26) NOT NULL,
	"weight" numeric(10, 2) DEFAULT '0' NOT NULL,
	"weight_unit" varchar(20),
	"packaging" varchar(50),
	"badge" varchar(50),
	"image_url" varchar(255),
	"price" numeric(10, 2) NOT NULL,
	"is_available" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "product_variation" ADD CONSTRAINT "product_variation_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;