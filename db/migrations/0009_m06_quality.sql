CREATE TABLE "app"."complaints" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"category" text NOT NULL,
	"detail" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"admin_id" uuid,
	"resolution" text,
	"resolved_at" timestamp with time zone,
	CONSTRAINT "complaint_input" CHECK ("app"."complaints"."category" IN ('quality','damage','missing','other')
    AND length(trim("app"."complaints"."detail")) BETWEEN 1 AND 500),
	CONSTRAINT "complaint_state" CHECK (("app"."complaints"."status"='open' AND "app"."complaints"."admin_id" IS NULL AND "app"."complaints"."resolution" IS NULL AND "app"."complaints"."resolved_at" IS NULL)
    OR ("app"."complaints"."status"='resolved' AND "app"."complaints"."admin_id" IS NOT NULL AND "app"."complaints"."admin_id"<>"app"."complaints"."customer_id"
      AND "app"."complaints"."resolution" IS NOT NULL AND length(trim("app"."complaints"."resolution")) BETWEEN 1 AND 500 AND "app"."complaints"."resolved_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "app"."ratings" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"customer_id" uuid NOT NULL,
	"score" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rating_range" CHECK ("app"."ratings"."score" BETWEEN 1 AND 5)
);
--> statement-breakpoint
ALTER TABLE "app"."complaints" ADD CONSTRAINT "complaints_order_id_handovers_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."handovers"("order_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."complaints" ADD CONSTRAINT "complaints_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."complaints" ADD CONSTRAINT "complaints_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."ratings" ADD CONSTRAINT "ratings_order_id_handovers_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."handovers"("order_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."ratings" ADD CONSTRAINT "ratings_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "complaint_queue" ON "app"."complaints" USING btree ("status","created_at");
--> statement-breakpoint
DO $permissions$
DECLARE runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,customer_id,score) ON app.ratings TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (order_id,customer_id,category,detail),
    UPDATE(status,admin_id,resolution,resolved_at) ON app.complaints TO %I',runtime);
END $permissions$;
