CREATE TYPE "public"."account_type" AS ENUM('distributor', 'dealer', 'hapistore', 'direct-store');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('distributor-admin', 'distributor-user', 'dealer-admin', 'dealer-user', 'hapistore-admin', 'hapistore-user', 'direct-store-admin', 'direct-store-user');--> statement-breakpoint
CREATE TYPE "public"."deployment_status" AS ENUM('processing', 'pending', 'cancelled', 'for-delivery', 'in-transit', 'delivered', 'to-receive', 'received', 'short-delivered');--> statement-breakpoint
CREATE TYPE "public"."deployment_type" AS ENUM('deployment', 'pullout', 'subject-for-pullout');--> statement-breakpoint
CREATE TYPE "public"."notification_status" AS ENUM('unread', 'read', 'acted');--> statement-breakpoint
CREATE TYPE "public"."cabcon_item_status" AS ENUM('manual-submit', 'matched', 'mismatch');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('processing', 'pending', 'cancelled', 'for-delivery', 'in-transit', 'delivered', 'to-receive', 'received');--> statement-breakpoint
CREATE TYPE "public"."bad_order_status" AS ENUM('reported', 'processing', 'pending', 'rejected', 'cancelled', 'approved');--> statement-breakpoint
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
	"isr_code" varchar(26),
	"sap_code" varchar(26),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "account_name_unique" UNIQUE("name")
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "access" (
	"id" varchar(26) PRIMARY KEY NOT NULL,
	"user_id" varchar(26) NOT NULL,
	"account_id" varchar(26) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "access_user_account_unique" UNIQUE("user_id","account_id")
);
--> statement-breakpoint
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
ALTER TABLE "access" ADD CONSTRAINT "access_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "access" ADD CONSTRAINT "access_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "freezer" ADD CONSTRAINT "freezer_variation_id_freezer_variation_id_fk" FOREIGN KEY ("variation_id") REFERENCES "public"."freezer_variation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment" ADD CONSTRAINT "deployment_origin_id_account_id_fk" FOREIGN KEY ("origin_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment" ADD CONSTRAINT "deployment_destination_id_account_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_item" ADD CONSTRAINT "deployment_item_deployment_id_deployment_id_fk" FOREIGN KEY ("deployment_id") REFERENCES "public"."deployment"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_item" ADD CONSTRAINT "deployment_item_designation_id_account_id_fk" FOREIGN KEY ("designation_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deployment_item" ADD CONSTRAINT "deployment_item_freezer_id_freezer_id_fk" FOREIGN KEY ("freezer_id") REFERENCES "public"."freezer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_sender_id_account_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification" ADD CONSTRAINT "notification_receiver_id_account_id_fk" FOREIGN KEY ("receiver_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon" ADD CONSTRAINT "cabcon_author_id_account_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon_item" ADD CONSTRAINT "cabcon_item_cabcon_id_cabcon_id_fk" FOREIGN KEY ("cabcon_id") REFERENCES "public"."cabcon"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon_item" ADD CONSTRAINT "cabcon_item_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cabcon_item" ADD CONSTRAINT "cabcon_item_freezer_id_freezer_id_fk" FOREIGN KEY ("freezer_id") REFERENCES "public"."freezer"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_variation" ADD CONSTRAINT "product_variation_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_account_id_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_item" ADD CONSTRAINT "order_item_variation_id_product_variation_id_fk" FOREIGN KEY ("variation_id") REFERENCES "public"."product_variation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order" ADD CONSTRAINT "bad_order_claimer_id_account_id_fk" FOREIGN KEY ("claimer_id") REFERENCES "public"."account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order" ADD CONSTRAINT "bad_order_order_id_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."order"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order_item" ADD CONSTRAINT "bad_order_item_bad_order_id_bad_order_id_fk" FOREIGN KEY ("bad_order_id") REFERENCES "public"."bad_order"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order_item" ADD CONSTRAINT "bad_order_item_product_id_product_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."product"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bad_order_item" ADD CONSTRAINT "bad_order_item_variation_id_product_variation_id_fk" FOREIGN KEY ("variation_id") REFERENCES "public"."product_variation"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "freezer_variation_spec_idx" ON "freezer_variation" USING btree ("brand","model","capacity","unit","year_model");--> statement-breakpoint
CREATE INDEX "deployment_origin_type_status_date_idx" ON "deployment" USING btree ("origin_id","deployment_type","status","deployment_date");--> statement-breakpoint
CREATE INDEX "order_account_status_idx" ON "order" USING btree ("account_id","order_status");--> statement-breakpoint
CREATE INDEX "order_order_date_idx" ON "order" USING btree ("order_date");--> statement-breakpoint
CREATE INDEX "order_item_order_idx" ON "order_item" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "bad_order_claimer_status_idx" ON "bad_order" USING btree ("claimer_id","status");--> statement-breakpoint
CREATE INDEX "bad_order_order_id_idx" ON "bad_order" USING btree ("order_id");--> statement-breakpoint
CREATE INDEX "bad_order_item_bad_order_idx" ON "bad_order_item" USING btree ("bad_order_id");