CREATE TYPE "public"."account_type" AS ENUM('distributor', 'dealer', 'hapistore', 'direct-store');--> statement-breakpoint
CREATE TABLE "account" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"type" "account_type" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"parent_id" varchar(26),
	"distributor_id" varchar(26),
	"name" varchar(255) NOT NULL,
	"address_line_1" varchar(255) NOT NULL,
	"address_line_2" varchar(255) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"isr_code" varchar(20),
	"sap_code" varchar(20),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "account_name_unique" UNIQUE("name")
);
