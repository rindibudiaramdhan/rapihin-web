-- Only for the initial bootstrap of a fresh local PostgreSQL volume.
BEGIN;
DO $bootstrap$
DECLARE
  db_name text := current_database();
  migrator text := db_name || '_migrator';
  app_role text := db_name || '_app';
BEGIN
  IF db_name NOT IN ('rapihin_dev', 'rapihin_test') THEN
    RAISE EXCEPTION 'Unexpected local database';
  END IF;
  EXECUTE format('CREATE ROLE %I LOGIN PASSWORD %L', migrator, pg_read_file('/run/secrets/migrator'));
  EXECUTE format('CREATE ROLE %I LOGIN PASSWORD %L', app_role, pg_read_file('/run/secrets/app'));
  EXECUTE format('REVOKE ALL ON DATABASE %I FROM PUBLIC', db_name);
  EXECUTE format('GRANT CONNECT, CREATE ON DATABASE %I TO %I', db_name, migrator);
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO %I', db_name, app_role);
  EXECUTE format('CREATE SCHEMA app AUTHORIZATION %I', migrator);
  EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', app_role);
END
$bootstrap$;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
-- Migrations grant table privileges explicitly. Audit tables may be insert-only.
COMMIT;
