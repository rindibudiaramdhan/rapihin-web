CREATE TABLE "app"."rating_moderations" (
	"order_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"hidden" boolean NOT NULL,
	"reason" text NOT NULL,
	"admin_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rating_moderations_order_id_version_pk" PRIMARY KEY("order_id","version"),
	CONSTRAINT "moderation_valid" CHECK ("app"."rating_moderations"."version">0 AND length(trim("app"."rating_moderations"."reason")) BETWEEN 1 AND 300)
);
--> statement-breakpoint
ALTER TABLE "app"."rating_moderations" ADD CONSTRAINT "rating_moderations_order_id_ratings_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."ratings"("order_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."rating_moderations" ADD CONSTRAINT "rating_moderations_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,version,hidden,reason,admin_id)
    ON app.rating_moderations TO %I', current_setting('rapihin.app_role'));
END $permissions$;
