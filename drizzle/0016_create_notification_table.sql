CREATE TYPE "public"."notification_status" AS ENUM('unread', 'read', 'acted');--> statement-breakpoint
CREATE TABLE "notification" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"sender_id" varchar(26) NOT NULL,
	"receiver_id" varchar(26) NOT NULL,
	"status" "notification_status" DEFAULT 'unread' NOT NULL,
	"message" varchar(255) NOT NULL,
	"link" varchar(255) NOT NULL,
	"read_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_sender_id_account_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_receiver_id_account_id_fk" FOREIGN KEY ("receiver_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;