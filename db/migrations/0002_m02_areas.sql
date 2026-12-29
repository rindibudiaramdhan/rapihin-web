CREATE TABLE "app"."addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"customer_id" uuid NOT NULL,
	"area_id" uuid NOT NULL,
	"label" text NOT NULL,
	"recipient" text NOT NULL,
	"phone" text NOT NULL,
	"street" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"is_main" boolean DEFAULT false NOT NULL,
	"archived_at" timestamp with time zone,
	CONSTRAINT "address_fields" CHECK (length(trim("app"."addresses"."label")) between 1 and 40
    AND length(trim("app"."addresses"."recipient")) between 1 and 100 AND length(trim("app"."addresses"."street")) between 1 and 300
    AND length("app"."addresses"."note")<=200 AND "app"."addresses"."phone" ~ '^[+]628[0-9]{7,12}$')
);
--> statement-breakpoint
CREATE TABLE "app"."partner_availability" (
	"partner_id" uuid PRIMARY KEY NOT NULL,
	"available" boolean DEFAULT false NOT NULL,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "app"."partner_service_areas" (
	"partner_id" uuid NOT NULL,
	"area_id" uuid NOT NULL,
	CONSTRAINT "partner_service_areas_partner_id_area_id_pk" PRIMARY KEY("partner_id","area_id")
);
--> statement-breakpoint
CREATE TABLE "app"."service_areas" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "service_areas_code_unique" UNIQUE("code")
);
--> statement-breakpoint
ALTER TABLE "app"."addresses" ADD CONSTRAINT "addresses_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."addresses" ADD CONSTRAINT "addresses_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."partner_availability" ADD CONSTRAINT "partner_availability_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."partner_service_areas" ADD CONSTRAINT "partner_service_areas_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."partner_service_areas" ADD CONSTRAINT "partner_service_areas_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "customer_main_address" ON "app"."addresses" USING btree ("customer_id") WHERE "app"."addresses"."is_main" AND "app"."addresses"."archived_at" IS NULL;--> statement-breakpoint
CREATE INDEX "customer_addresses" ON "app"."addresses" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "partners_by_area" ON "app"."partner_service_areas" USING btree ("area_id","partner_id");
--> statement-breakpoint
INSERT INTO app.service_areas(code,name) VALUES ('CIL','Cilandak'),('PSM','Pasar Minggu');
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT ON app.service_areas TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE (label,recipient,phone,street,note,area_id,is_main,archived_at)
    ON app.addresses TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT, DELETE ON app.partner_service_areas TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT, UPDATE (available,changed_at) ON app.partner_availability TO %I', runtime);
END
$permissions$;
