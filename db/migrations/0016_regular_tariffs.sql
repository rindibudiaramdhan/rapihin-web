-- Only current regular ironing rates. Existing order items retain their price snapshots.
UPDATE app.tariffs t SET rate = 7000
FROM app.services s
WHERE t.service_id = s.id AND s.code = 'daily' AND t.unit = 'kg'
  AND t.valid_from <= now() AND (t.valid_until IS NULL OR t.valid_until > now())
  AND t.rate <> 7000;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT UPDATE (rate) ON app.tariffs TO %I', current_setting('rapihin.app_role'));
END
$permissions$;
