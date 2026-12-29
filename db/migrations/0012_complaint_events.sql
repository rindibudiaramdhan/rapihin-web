CREATE TABLE "app"."complaint_events" (
	"order_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"actor_id" uuid NOT NULL,
	"action" text NOT NULL,
	"note" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "complaint_events_order_id_version_pk" PRIMARY KEY("order_id","version"),
	CONSTRAINT "complaint_event_valid" CHECK ("app"."complaint_events"."version">0 AND "app"."complaint_events"."action" IN ('report','resolve','escalate','reopen')
    AND length(trim("app"."complaint_events"."note")) BETWEEN 1 AND 500)
);
--> statement-breakpoint
ALTER TABLE "app"."complaint_events" ADD CONSTRAINT "complaint_events_order_id_complaints_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."complaints"("order_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."complaint_events" ADD CONSTRAINT "complaint_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
INSERT INTO app.complaint_events(order_id,version,actor_id,action,note,created_at)
  SELECT order_id,1,customer_id,'report',detail,created_at FROM app.complaints
  UNION ALL SELECT order_id,2,admin_id,'resolve',resolution,resolved_at FROM app.complaints WHERE status='resolved';
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,version,actor_id,action,note) ON app.complaint_events TO %I',current_setting('rapihin.app_role'));
END $permissions$;
