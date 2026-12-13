CREATE TYPE "public"."deployment_status" AS ENUM('processing', 'pending', 'cancelled', 'for-delivery', 'in-transit', 'delivered', 'to-receive', 'received', 'short-delivered');--> statement-breakpoint
CREATE TYPE "public"."deployment_type" AS ENUM('deployment', 'pullout', 'subject-for-pullout');--> statement-breakpoint
CREATE TABLE "deployment" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"origin_id" varchar(26) NOT NULL,
	"deployment_type" "deployment_type" NOT NULL,
	"status" "deployment_status" NOT NULL,
	"destination_id" varchar(26) NOT NULL,
	"destination_address_line_1" varchar(255) NOT NULL,
	"destination_address_line_2" varchar(255) NOT NULL,
	"deployment_date" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "deployment_item" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"deployment_id" varchar(26) NOT NULL,
	"designation_id" varchar(26) NOT NULL,
	"freezer_id" varchar(26) NOT NULL,
	"status" "deployment_status" NOT NULL,
	"received" boolean DEFAULT false NOT NULL,
	"received_at" timestamp with time zone,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "deployment" ADD CONSTRAINT "deployment_origin_id_account_id_fk" FOREIGN KEY ("origin_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment" ADD CONSTRAINT "deployment_destination_id_account_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_item" ADD CONSTRAINT "deployment_item_deployment_id_deployment_id_fk" FOREIGN KEY ("deployment_id") REFERENCES "public"."deployment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_item" ADD CONSTRAINT "deployment_item_designation_id_account_id_fk" FOREIGN KEY ("designation_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_item" ADD CONSTRAINT "deployment_item_freezer_id_freezer_id_fk" FOREIGN KEY ("freezer_id") REFERENCES "public"."freezer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "deployment_origin_type_status_date_idx" ON "deployment" USING btree ("origin_id","deployment_type","status","deployment_date");