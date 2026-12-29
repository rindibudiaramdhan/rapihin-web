CREATE TABLE "app"."payment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" text DEFAULT 'local' NOT NULL,
	"event_id" uuid NOT NULL,
	"payment_id" uuid,
	"external_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"verified" boolean NOT NULL,
	"outcome" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reported_amount" text NOT NULL,
	"currency" text NOT NULL,
	CONSTRAINT "provider_event" UNIQUE("provider","event_id")
);
--> statement-breakpoint
CREATE TABLE "app"."payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"quote_id" uuid NOT NULL,
	"provider" text DEFAULT 'local' NOT NULL,
	"external_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"method" text NOT NULL,
	"amount" bigint NOT NULL,
	"currency" text DEFAULT 'IDR' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"paid_at" timestamp with time zone,
	"applied_at" timestamp with time zone,
	CONSTRAINT "payment_reference" UNIQUE("provider","external_id"),
	CONSTRAINT "payment_terms" CHECK ("app"."payments"."amount">0 AND "app"."payments"."currency"='IDR' AND "app"."payments"."method" IN ('QRIS','VA')
    AND "app"."payments"."expires_at">"app"."payments"."created_at"),
	CONSTRAINT "payment_state" CHECK (("app"."payments"."status" IN ('pending','expired','failed') AND "app"."payments"."paid_at" IS NULL AND "app"."payments"."applied_at" IS NULL)
    OR ("app"."payments"."status"='paid' AND "app"."payments"."paid_at" IS NOT NULL AND "app"."payments"."applied_at" IS NOT NULL)
    OR ("app"."payments"."status"='reconcile' AND "app"."payments"."paid_at" IS NOT NULL AND "app"."payments"."applied_at" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "app"."receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_id" uuid NOT NULL,
	"number" text NOT NULL,
	"details" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "receipts_payment_id_unique" UNIQUE("payment_id"),
	CONSTRAINT "receipts_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "app"."orders" DROP CONSTRAINT "order_valid";--> statement-breakpoint
ALTER TABLE "app"."payment_events" ADD CONSTRAINT "payment_events_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "app"."payments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."payments" ADD CONSTRAINT "payments_order_id_quote_id_order_quotes_order_id_id_fk" FOREIGN KEY ("order_id","quote_id") REFERENCES "app"."order_quotes"("order_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."receipts" ADD CONSTRAINT "receipts_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "app"."payments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "applied_payment" ON "app"."payments" USING btree ("order_id") WHERE "app"."payments"."applied_at" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "pending_payment" ON "app"."payments" USING btree ("order_id") WHERE "app"."payments"."status"='pending';--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "order_valid" CHECK ("app"."orders"."slot_start"<"app"."orders"."slot_end" AND "app"."orders"."version">0 AND "app"."orders"."status" IN ('requested','accepted','pickup','review','disputed','payment','paid','cancelled'));
--> statement-breakpoint
CREATE INDEX payments_order_time ON app.payments(order_id,created_at DESC);
--> statement-breakpoint
CREATE INDEX events_by_payment ON app.payment_events(payment_id);
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,quote_id,method,amount,expires_at), UPDATE(status,paid_at,applied_at)
    ON app.payments TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT ON app.payment_events, app.receipts TO %I',runtime);
END
$permissions$;
