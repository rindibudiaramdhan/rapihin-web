import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import target from '../server/staging-target.json' with { type: 'json' }
import { checkCloudTarget } from './staging-target.mjs'

const baseline = readFileSync(new URL('../db/cloud/0000_staging.sql', import.meta.url), 'utf8')
  .replaceAll('\r\n', '\n').trim()
export const digest = createHash('sha256').update(baseline).digest('hex')
const tables = [...baseline.matchAll(/CREATE TABLE "app"\."([a-z_]+)"/g)].map(m => m[1]).sort()
if (tables.length !== 39 || baseline.includes('$baseline$')) throw new Error('Invalid cloud baseline')

// Pass the complete batch to one transaction on the selected branch. No connection URL fallback.
export function stagingMigration(observed) {
  checkCloudTarget(observed, 'migrate')
  const endpoint = target.host.split('.')[0]
  if (!/^[a-z0-9-]+$/.test(target.project)) throw new Error('Invalid project')
  return [
    "SET LOCAL lock_timeout = '5s'",
    "SET LOCAL statement_timeout = '45s'",
    "SET LOCAL search_path = pg_catalog, public",
    `DO $guard$
    BEGIN
      IF current_setting('neon.project_id',true) IS DISTINCT FROM '${target.project}'
         OR current_setting('neon.branch_id',true) IS DISTINCT FROM '${target.branch}'
         OR current_setting('neon.endpoint_id',true) IS DISTINCT FROM '${endpoint}'
         OR current_database() <> 'neondb' OR current_user <> 'neondb_owner'
         OR NOT pg_has_role(current_user,'rapihin_staging_migrator','SET')
         OR NOT EXISTS (SELECT FROM pg_namespace WHERE nspname='app'
            AND nspowner='rapihin_staging_migrator'::regrole)
         OR has_schema_privilege('rapihin_staging_app','app','CREATE')
         OR has_schema_privilege('rapihin_staging_app','public','CREATE')
         OR EXISTS (SELECT FROM pg_roles WHERE rolname IN ('rapihin_staging_app','rapihin_staging_migrator')
                    AND (rolsuper OR rolbypassrls OR rolcreatedb OR rolcreaterole))
         OR has_database_privilege('rapihin_staging_app',current_database(),'CREATE')
         OR pg_has_role('rapihin_staging_app','rapihin_staging_migrator','MEMBER')
      THEN RAISE EXCEPTION 'Staging identity rejected'; END IF;
      PERFORM pg_advisory_xact_lock(9102502);
    END $guard$`,
    'CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public',
    'CREATE SCHEMA IF NOT EXISTS rapihin_migrations AUTHORIZATION rapihin_staging_migrator',
    'SET LOCAL ROLE rapihin_staging_migrator',
    "SELECT set_config('rapihin.app_role','rapihin_staging_app',true)",
    `CREATE TABLE IF NOT EXISTS rapihin_migrations.history (
       version integer PRIMARY KEY, checksum text NOT NULL,
       applied_at timestamptz NOT NULL DEFAULT clock_timestamp())`,
    `DO $baseline$
    BEGIN
      IF EXISTS (SELECT FROM rapihin_migrations.history) THEN
        IF NOT EXISTS (SELECT FROM rapihin_migrations.history WHERE version=0 AND checksum='${digest}')
          OR EXISTS (SELECT FROM rapihin_migrations.history WHERE version<>0)
        THEN RAISE EXCEPTION 'Unknown migration history'; END IF;
      ELSE
        IF EXISTS (SELECT FROM pg_class WHERE relnamespace='app'::regnamespace)
        THEN RAISE EXCEPTION 'Refusing nonempty schema'; END IF;
        ${baseline}
        INSERT INTO rapihin_migrations.history(version,checksum) VALUES (0,'${digest}');
      END IF;
    END $baseline$`,
    `DO $verify$
    DECLARE runtime text := current_setting('rapihin.app_role');
    BEGIN
      IF (SELECT array_agg(tablename::text ORDER BY tablename COLLATE "C")
          FROM pg_tables WHERE schemaname='app') IS DISTINCT FROM ARRAY['${tables.join("','")}']
        OR EXISTS (SELECT FROM pg_tables WHERE schemaname='app' AND tableowner<>current_user)
        OR NOT EXISTS (SELECT FROM pg_extension WHERE extname='btree_gist' AND extnamespace='public'::regnamespace)
        OR NOT EXISTS (SELECT FROM pg_constraint WHERE conrelid='app.tariffs'::regclass AND conname='tariff_periods' AND contype='x')
        OR (SELECT count(*) FROM app.roles WHERE code IN ('customer','mitra','hr','admin'))<>4
        OR NOT has_column_privilege(runtime,'app.customer_profiles','preferred_name','UPDATE')
        OR has_schema_privilege(runtime,'rapihin_migrations','USAGE')
        OR has_table_privilege(runtime,'app.audit_logs','UPDATE,DELETE')
        OR EXISTS (SELECT FROM pg_class WHERE relnamespace='app'::regnamespace AND relkind='r'
                   AND has_table_privilege(runtime,oid,'DELETE,TRUNCATE,TRIGGER'))
        OR EXISTS (SELECT FROM pg_tables WHERE schemaname='app'
          AND tablename NOT IN ('roles','users','user_roles','auth_challenges','sessions','audit_logs','customer_profiles')
          AND has_any_column_privilege(runtime,format('%I.%I',schemaname,tablename),'SELECT,INSERT,UPDATE'))
      THEN RAISE EXCEPTION 'Staging verification failed'; END IF;
    END $verify$`,
    'SELECT version,checksum FROM rapihin_migrations.history',
  ]
}
