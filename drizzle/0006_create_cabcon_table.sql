CREATE TYPE "public"."cabcon_item_status" AS ENUM('manual-submit', 'matched', 'mismatch');--> statement-breakpoint
CREATE TABLE "cabcon" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"code_month" varchar(255) NOT NULL,
	"status" boolean DEFAULT true NOT NULL,
	"start_date" date DEFAULT now() NOT NULL,
	"end_date" date NOT NULL,
	"author_id" varchar(26) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "cabcon_code_month_unique" UNIQUE("code_month")
);
--> statement-breakpoint
CREATE TABLE "cabcon_item" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"cabcon_id" varchar(26) NOT NULL,
	"account_id" varchar(26) NOT NULL,
	"freezer_id" varchar(26) NOT NULL,
	"status" "cabcon_item_status" DEFAULT 'manual-submit' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "cabcon" ADD CONSTRAINT "cabcon_author_id_account_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon_item" ADD CONSTRAINT "cabcon_item_cabcon_id_cabcon_id_fk" FOREIGN KEY ("cabcon_id") REFERENCES "public"."cabcon"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon_item" ADD CONSTRAINT "cabcon_item_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon_item" ADD CONSTRAINT "cabcon_item_freezer_id_freezer_id_fk" FOREIGN KEY ("freezer_id") REFERENCES "public"."freezer"("id") ON DELETE no action ON UPDATE no action;