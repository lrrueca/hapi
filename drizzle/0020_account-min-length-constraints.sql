ALTER TABLE "account" ADD CONSTRAINT "account_address_line_1_min_length" CHECK (length("account"."address_line_1") >= 5);--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_address_line_2_min_length" CHECK (length("account"."address_line_2") >= 5);--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_phone_min_length" CHECK (length("account"."phone") >= 7);