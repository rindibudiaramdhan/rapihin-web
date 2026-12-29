CREATE TABLE "app"."order_status_histories" (
	"order_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"actor_id" uuid NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_status_histories_order_id_version_pk" PRIMARY KEY("order_id","version")
);
--> statement-breakpoint
CREATE TABLE "app"."order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"name" text NOT NULL,
	"tariff_id" uuid NOT NULL,
	"unit" text NOT NULL,
	"rate" bigint NOT NULL,
	"minimum" integer NOT NULL,
	"delivery" bigint NOT NULL,
	"commission_bps" integer NOT NULL,
	"amount" integer NOT NULL,
	"estimate" bigint NOT NULL,
	CONSTRAINT "order_items_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "item_valid" CHECK ("app"."order_items"."estimate">0 AND "app"."order_items"."rate">0 AND "app"."order_items"."minimum">0 AND "app"."order_items"."delivery">=0 AND
  (("app"."order_items"."unit"='kg' AND "app"."order_items"."amount" BETWEEN 500 AND 30000 AND "app"."order_items"."amount"%100=0)
    OR ("app"."order_items"."unit"='pcs' AND "app"."order_items"."amount">0)))
);
--> statement-breakpoint
CREATE TABLE "app"."orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"public_code" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"area_id" uuid NOT NULL,
	"address_id" uuid NOT NULL,
	"address_snapshot" jsonb NOT NULL,
	"perfume_id" uuid NOT NULL,
	"perfume_name" text NOT NULL,
	"slot_start" timestamp with time zone NOT NULL,
	"slot_end" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'requested' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_public_code_unique" UNIQUE("public_code"),
	CONSTRAINT "orders_request" UNIQUE("customer_id","idempotency_key"),
	CONSTRAINT "order_valid" CHECK ("app"."orders"."slot_start"<"app"."orders"."slot_end" AND "app"."orders"."version">0 AND "app"."orders"."status" IN ('requested','cancelled'))
);
--> statement-breakpoint
CREATE TABLE "app"."perfume_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "perfume_options_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "app"."services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "services_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "app"."tariffs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_id" uuid NOT NULL,
	"area_id" uuid NOT NULL,
	"unit" text NOT NULL,
	"rate" bigint NOT NULL,
	"minimum" integer NOT NULL,
	"delivery" bigint NOT NULL,
	"commission_bps" integer NOT NULL,
	"valid_from" timestamp with time zone NOT NULL,
	"valid_until" timestamp with time zone,
	CONSTRAINT "tariff_valid" CHECK ("app"."tariffs"."unit" IN ('kg','pcs') AND "app"."tariffs"."rate">0 AND "app"."tariffs"."minimum">0
    AND "app"."tariffs"."delivery">=0 AND "app"."tariffs"."commission_bps" BETWEEN 0 AND 10000 AND "app"."tariffs"."valid_from"<"app"."tariffs"."valid_until")
);
--> statement-breakpoint
ALTER TABLE "app"."order_status_histories" ADD CONSTRAINT "order_status_histories_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_status_histories" ADD CONSTRAINT "order_status_histories_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "order_items_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "app"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "order_items_tariff_id_tariffs_id_fk" FOREIGN KEY ("tariff_id") REFERENCES "app"."tariffs"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_address_id_addresses_id_fk" FOREIGN KEY ("address_id") REFERENCES "app"."addresses"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_perfume_id_perfume_options_id_fk" FOREIGN KEY ("perfume_id") REFERENCES "app"."perfume_options"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."tariffs" ADD CONSTRAINT "tariffs_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "app"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."tariffs" ADD CONSTRAINT "tariffs_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "customer_orders" ON "app"."orders" USING btree ("customer_id","created_at");
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA app;
--> statement-breakpoint
ALTER TABLE app.tariffs ADD CONSTRAINT tariff_periods EXCLUDE USING gist
 (service_id WITH =, area_id WITH =, unit WITH =, tstzrange(valid_from,valid_until,'[)') WITH &&);
--> statement-breakpoint
ALTER TABLE app.addresses ADD CONSTRAINT address_owner UNIQUE(id,customer_id);
--> statement-breakpoint
ALTER TABLE app.orders ADD CONSTRAINT order_address_owner FOREIGN KEY(address_id,customer_id)
 REFERENCES app.addresses(id,customer_id);
--> statement-breakpoint
INSERT INTO app.services(code,name) VALUES ('daily','Setrika Reguler'),('hanger','Setrika + Hanger'),
 ('sensitive','Perawatan Bahan Sensitif');
--> statement-breakpoint
INSERT INTO app.perfume_options(code,name) VALUES ('none','Tanpa parfum'),('lavender','Lavender Segar'),
 ('sakura','Bunga Sakura'),('blossom','Blossom'),('own','Pewangi Sendiri');
--> statement-breakpoint
-- Development examples only. Minimum is expressed in grams or pieces.
INSERT INTO app.tariffs(service_id,area_id,unit,rate,minimum,delivery,commission_bps,valid_from)
 SELECT s.id,a.id,t.unit,t.rate,t.minimum,10000,0,now()
 FROM (VALUES ('daily','kg',7000,1000),('hanger','kg',8000,1000),('sensitive','pcs',15000,1))
 AS t(code,unit,rate,minimum) JOIN app.services s ON s.code=t.code
 CROSS JOIN app.service_areas a WHERE a.code IN ('CIL','PSM');
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT ON app.services, app.perfume_options, app.tariffs TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT ON app.order_status_histories, app.order_items TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE(status,version) ON app.orders TO %I', runtime);
END
$permissions$;
