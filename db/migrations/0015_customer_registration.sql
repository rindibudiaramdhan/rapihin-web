ALTER TABLE "app"."users" ADD COLUMN "password_hash" text;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT INSERT (password_hash) ON app.users TO %I', current_setting('rapihin.app_role'));
END
$permissions$;
--> statement-breakpoint
-- A pending address must never qualify for pricing or dispatch.
INSERT INTO app.service_areas(code,name,active) VALUES ('UNASSIGNED','Wilayah belum terkonfirmasi',false);
