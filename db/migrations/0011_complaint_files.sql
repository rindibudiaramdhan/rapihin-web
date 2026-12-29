CREATE TABLE "app"."complaint_files" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"width" integer NOT NULL,
	"height" integer NOT NULL,
	"rgb" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "complaint_pixels" CHECK ("app"."complaint_files"."width" BETWEEN 1 AND 512 AND "app"."complaint_files"."height" BETWEEN 1 AND 512
  AND length("app"."complaint_files"."rgb")=4*"app"."complaint_files"."width"*"app"."complaint_files"."height" AND "app"."complaint_files"."rgb" !~ '[^A-Za-z0-9+/]')
);
--> statement-breakpoint
ALTER TABLE "app"."complaint_files" ADD CONSTRAINT "complaint_files_order_id_complaints_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."complaints"("order_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (order_id,width,height,rgb) ON app.complaint_files TO %I',current_setting('rapihin.app_role'));
END $permissions$;
