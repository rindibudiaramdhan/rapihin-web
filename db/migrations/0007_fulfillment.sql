CREATE TABLE "app"."earnings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"service_amount" bigint NOT NULL,
	"commission_bps" integer NOT NULL,
	"commission" bigint NOT NULL,
	"net_amount" bigint NOT NULL,
	"status" text DEFAULT 'held' NOT NULL,
	"eligible_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "earnings_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "held_earning" CHECK ("app"."earnings"."status"='held' AND "app"."earnings"."eligible_at" IS NULL),
	CONSTRAINT "earning_amounts" CHECK ("app"."earnings"."service_amount">0 AND "app"."earnings"."commission_bps" BETWEEN 0 AND 10000 AND
    "app"."earnings"."commission"=round("app"."earnings"."service_amount"::numeric*"app"."earnings"."commission_bps"/10000) AND "app"."earnings"."net_amount"="app"."earnings"."service_amount"-"app"."earnings"."commission")
);
--> statement-breakpoint
CREATE TABLE "app"."handovers" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"partner_id" uuid NOT NULL,
	"recipient" text NOT NULL,
	"note" text NOT NULL,
	"delivered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "handover_partner" UNIQUE("order_id","partner_id"),
	CONSTRAINT "handover_details" CHECK (length(trim("app"."handovers"."recipient")) BETWEEN 1 AND 100 AND length("app"."handovers"."note")<=180)
);
--> statement-breakpoint
ALTER TABLE "app"."orders" DROP CONSTRAINT "order_valid";--> statement-breakpoint
ALTER TABLE "app"."earnings" ADD CONSTRAINT "earnings_order_id_partner_id_handovers_order_id_partner_id_fk" FOREIGN KEY ("order_id","partner_id") REFERENCES "app"."handovers"("order_id","partner_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."handovers" ADD CONSTRAINT "handovers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."handovers" ADD CONSTRAINT "handovers_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "partner_earnings" ON "app"."earnings" USING btree ("partner_id","created_at");--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "order_valid" CHECK ("app"."orders"."slot_start"<"app"."orders"."slot_end" AND "app"."orders"."version">0 AND "app"."orders"."status" IN
    ('requested','accepted','pickup','review','disputed','payment','paid','ironing','ready','returning','delivered','cancelled'));
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,partner_id,recipient,note) ON app.handovers TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (order_id,partner_id,service_amount,commission_bps,commission,net_amount)
    ON app.earnings TO %I',runtime);
END
$permissions$;
