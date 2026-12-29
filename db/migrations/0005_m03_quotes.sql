ALTER TABLE "app"."order_items" ADD CONSTRAINT "item_order_id" UNIQUE("order_id","id");--> statement-breakpoint
CREATE TABLE "app"."order_weight_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"item_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"unit" text NOT NULL,
	"amount" integer NOT NULL,
	CONSTRAINT "measurement_revision" UNIQUE("order_id","revision"),
	CONSTRAINT "measurement_source" UNIQUE("order_id","id","revision"),
	CONSTRAINT "measurement_valid" CHECK ("app"."order_weight_records"."revision">0 AND (("app"."order_weight_records"."unit"='kg' AND "app"."order_weight_records"."amount" BETWEEN 500 AND 30000
    AND "app"."order_weight_records"."amount"%100=0) OR ("app"."order_weight_records"."unit"='pcs' AND "app"."order_weight_records"."amount">0)))
);
--> statement-breakpoint
CREATE TABLE "app"."order_quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"measurement_id" uuid NOT NULL,
	"subtotal" bigint NOT NULL,
	"delivery" bigint NOT NULL,
	"total" bigint NOT NULL,
	"decision" text DEFAULT 'pending' NOT NULL,
	"decided_at" timestamp with time zone,
	"decided_by" uuid,
	"reason" text,
	CONSTRAINT "quote_revision" UNIQUE("order_id","revision"),
	CONSTRAINT "quote_order_id" UNIQUE("order_id","id"),
	CONSTRAINT "quote_amounts" CHECK ("app"."order_quotes"."subtotal">0 AND "app"."order_quotes"."delivery">=0 AND "app"."order_quotes"."total"="app"."order_quotes"."subtotal"+"app"."order_quotes"."delivery"),
	CONSTRAINT "quote_decision" CHECK (("app"."order_quotes"."decision"='pending' AND "app"."order_quotes"."decided_at" IS NULL AND "app"."order_quotes"."decided_by" IS NULL AND "app"."order_quotes"."reason" IS NULL)
    OR ("app"."order_quotes"."decided_at" IS NOT NULL AND "app"."order_quotes"."decided_by" IS NOT NULL AND
      (("app"."order_quotes"."decision"='approved' AND "app"."order_quotes"."reason" IS NULL) OR
       ("app"."order_quotes"."decision"='disputed' AND "app"."order_quotes"."reason" IS NOT NULL AND length(trim("app"."order_quotes"."reason")) BETWEEN 1 AND 300))))
);
--> statement-breakpoint
ALTER TABLE "app"."orders" DROP CONSTRAINT "order_valid";--> statement-breakpoint
ALTER TABLE "app"."order_weight_records" ADD CONSTRAINT "order_weight_records_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_weight_records" ADD CONSTRAINT "order_weight_records_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_weight_records" ADD CONSTRAINT "order_weight_records_order_id_item_id_order_items_order_id_id_fk" FOREIGN KEY ("order_id","item_id") REFERENCES "app"."order_items"("order_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_quotes" ADD CONSTRAINT "order_quotes_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_quotes" ADD CONSTRAINT "order_quotes_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_quotes" ADD CONSTRAINT "quote_measurement" FOREIGN KEY ("order_id","measurement_id","revision") REFERENCES "app"."order_weight_records"("order_id","id","revision") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "accepted_quote" ON "app"."order_quotes" USING btree ("order_id") WHERE "app"."order_quotes"."decision"='approved';--> statement-breakpoint
CREATE UNIQUE INDEX "open_quote" ON "app"."order_quotes" USING btree ("order_id") WHERE "app"."order_quotes"."decision"='pending';--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "order_valid" CHECK ("app"."orders"."slot_start"<"app"."orders"."slot_end" AND "app"."orders"."version">0 AND "app"."orders"."status" IN ('requested','accepted','pickup','review','disputed','payment','cancelled'));
--> statement-breakpoint
CREATE FUNCTION app.guard_quote_decision() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.decision <> 'pending' OR NEW.decision = 'pending' THEN
    RAISE EXCEPTION 'A quote decision is final';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER quote_decision_once BEFORE UPDATE ON app.order_quotes
  FOR EACH ROW EXECUTE FUNCTION app.guard_quote_decision();
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,item_id,revision,actor_id,amount,unit)
    ON app.order_weight_records TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (order_id,revision,measurement_id,subtotal,delivery,total),
    UPDATE(decision,decided_at,decided_by,reason) ON app.order_quotes TO %I',runtime);
END
$permissions$;
