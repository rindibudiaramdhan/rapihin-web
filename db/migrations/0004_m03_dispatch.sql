CREATE TABLE "app"."order_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"offer_id" uuid NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"end_reason" text,
	CONSTRAINT "order_assignments_offer_id_unique" UNIQUE("offer_id")
);
--> statement-breakpoint
CREATE TABLE "app"."order_offers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"state" text DEFAULT 'pending' NOT NULL,
	"responded_at" timestamp with time zone,
	CONSTRAINT "offer_valid" CHECK ("app"."order_offers"."expires_at">"app"."order_offers"."created_at" AND "app"."order_offers"."state" IN ('pending','accepted','declined','expired','closed'))
);
--> statement-breakpoint
ALTER TABLE "app"."orders" DROP CONSTRAINT "order_valid";--> statement-breakpoint
ALTER TABLE "app"."order_assignments" ADD CONSTRAINT "order_assignments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_assignments" ADD CONSTRAINT "order_assignments_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_assignments" ADD CONSTRAINT "order_assignments_offer_id_order_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "app"."order_offers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_offers" ADD CONSTRAINT "order_offers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_offers" ADD CONSTRAINT "order_offers_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "one_order_assignment" ON "app"."order_assignments" USING btree ("order_id") WHERE "app"."order_assignments"."ended_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "one_partner_assignment" ON "app"."order_assignments" USING btree ("partner_id") WHERE "app"."order_assignments"."ended_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "one_pending_offer" ON "app"."order_offers" USING btree ("order_id","partner_id") WHERE "app"."order_offers"."state"='pending';--> statement-breakpoint
CREATE INDEX "partner_inbox" ON "app"."order_offers" USING btree ("partner_id","state","expires_at");--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "order_valid" CHECK ("app"."orders"."slot_start"<"app"."orders"."slot_end" AND "app"."orders"."version">0 AND "app"."orders"."status" IN ('requested','accepted','cancelled'));
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,partner_id,expires_at), UPDATE(state,responded_at)
    ON app.order_offers TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (order_id,partner_id,offer_id), UPDATE(ended_at,end_reason)
    ON app.order_assignments TO %I',runtime);
END
$permissions$;
