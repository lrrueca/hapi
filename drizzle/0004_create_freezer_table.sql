CREATE TABLE "freezer" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"variation_id" varchar(26) NOT NULL,
	"barcode" varchar(255) NOT NULL,
	"distributor_id" varchar(26) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "freezer_barcode_unique" UNIQUE("barcode")
);
--> statement-breakpoint
CREATE TABLE "freezer_variation" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"brand" varchar(255) NOT NULL,
	"model" varchar(255) NOT NULL,
	"year_model" integer NOT NULL,
	"capacity" real NOT NULL,
	"unit" varchar(12) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "freezer" ADD CONSTRAINT "freezer_variation_id_freezer_variation_id_fk" FOREIGN KEY ("variation_id") REFERENCES "public"."freezer_variation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "freezer_variation_spec_idx" ON "freezer_variation" USING btree ("brand","model","capacity","unit","year_model");