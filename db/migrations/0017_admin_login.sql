ALTER TABLE app.users
  ADD COLUMN admin_username text UNIQUE CHECK (admin_username ~ '^[a-z0-9][a-z0-9_.-]{2,63}$'),
  ADD COLUMN admin_failures integer NOT NULL DEFAULT 0,
  ADD COLUMN admin_window timestamptz;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT UPDATE (admin_failures,admin_window) ON app.users TO %I', current_setting('rapihin.app_role'));
END
$permissions$;
