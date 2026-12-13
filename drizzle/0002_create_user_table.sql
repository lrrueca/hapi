CREATE TYPE "public"."user_role" AS ENUM('distributor-admin', 'distributor-user', 'dealer-admin', 'dealer-user', 'hapistore-admin', 'hapistore-user', 'direct-store-admin', 'direct-store-user');--> statement-breakpoint
CREATE TABLE "user" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"role" "user_role" NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"first_name" varchar(255) NOT NULL,
	"middle_name" varchar(255),
	"last_name" varchar(255) NOT NULL,
	"address_line_1" varchar(255) NOT NULL,
	"address_line_2" varchar(255) NOT NULL,
	"phone" varchar(32) NOT NULL,
	"username" varchar(255) NOT NULL,
	"password" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
