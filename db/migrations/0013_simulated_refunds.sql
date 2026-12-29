CREATE TABLE "app"."refunds" (
	"payment_id" uuid PRIMARY KEY NOT NULL,
	"order_id" uuid NOT NULL,
	"request_key" uuid NOT NULL,
	"admin_id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"reason" text NOT NULL,
	"status" text DEFAULT 'simulated' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "refunds_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "refunds_request_key_unique" UNIQUE("request_key"),
	CONSTRAINT "refund_valid" CHECK ("app"."refunds"."amount">0 AND "app"."refunds"."status"='simulated'
  AND length(trim("app"."refunds"."reason")) BETWEEN 1 AND 500)
);
--> statement-breakpoint
ALTER TABLE "app"."refunds" ADD CONSTRAINT "refunds_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "app"."payments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."refunds" ADD CONSTRAINT "refunds_order_id_complaints_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."complaints"("order_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."refunds" ADD CONSTRAINT "refunds_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (payment_id,order_id,request_key,admin_id,amount,reason) ON app.refunds TO %I',current_setting('rapihin.app_role'));
END $permissions$;
