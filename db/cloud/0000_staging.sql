-- Cloud baseline through local 0014. Apply via scripts/staging-migration.mjs only.
CREATE TABLE "app"."audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"object_type" text NOT NULL,
	"object_id" uuid NOT NULL,
	"request_id" text NOT NULL,
	"outcome" text NOT NULL,
	"reason_code" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "audit_outcome" CHECK ("app"."audit_logs"."outcome" IN ('success', 'denied', 'failure'))
);
--> statement-breakpoint
CREATE TABLE "app"."auth_challenges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"purpose" text NOT NULL,
	"channel" text NOT NULL,
	"destination_hash" text NOT NULL,
	"provider_ref" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"max_attempts" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	CONSTRAINT "auth_challenges_provider_ref_unique" UNIQUE("provider_ref"),
	CONSTRAINT "challenge_purpose" CHECK ("app"."auth_challenges"."purpose" IN ('register', 'login', 'recovery')),
	CONSTRAINT "challenge_channel" CHECK ("app"."auth_challenges"."channel" IN ('phone', 'email')),
	CONSTRAINT "destination_digest" CHECK ("app"."auth_challenges"."destination_hash" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "attempt_limit" CHECK ("app"."auth_challenges"."max_attempts" > 0 AND "app"."auth_challenges"."attempts" BETWEEN 0 AND "app"."auth_challenges"."max_attempts"),
	CONSTRAINT "challenge_window" CHECK ("app"."auth_challenges"."expires_at" > "app"."auth_challenges"."created_at" AND
    "app"."auth_challenges"."consumed_at" >= "app"."auth_challenges"."created_at" AND "app"."auth_challenges"."consumed_at" < "app"."auth_challenges"."expires_at")
);
--> statement-breakpoint
CREATE TABLE "app"."roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roles_code_unique" UNIQUE("code"),
	CONSTRAINT "role_code" CHECK ("app"."roles"."code" IN ('customer', 'mitra', 'hr', 'admin'))
);
--> statement-breakpoint
CREATE TABLE "app"."sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"revoked_at" timestamp with time zone,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "session_digest" CHECK ("app"."sessions"."token_hash" ~ '^[0-9a-f]{64}$'),
	CONSTRAINT "session_window" CHECK ("app"."sessions"."expires_at" > "app"."sessions"."created_at" AND "app"."sessions"."revoked_at" >= "app"."sessions"."created_at")
);
--> statement-breakpoint
CREATE TABLE "app"."user_roles" (
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"granted_by" uuid,
	"granted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_roles_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
ALTER TABLE "app"."user_roles" ENABLE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE TABLE "app"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"phone_e164" text,
	"email_normalized" text,
	"phone_verified_at" timestamp with time zone,
	"email_verified_at" timestamp with time zone,
	"display_name" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_phone_e164_unique" UNIQUE("phone_e164"),
	CONSTRAINT "users_email_normalized_unique" UNIQUE("email_normalized"),
	CONSTRAINT "contact_required" CHECK ("app"."users"."phone_e164" IS NOT NULL OR "app"."users"."email_normalized" IS NOT NULL),
	CONSTRAINT "phone_format" CHECK ("app"."users"."phone_e164" ~ '^[+][1-9][0-9]{1,14}$'),
	CONSTRAINT "email_format" CHECK ("app"."users"."email_normalized" = lower("app"."users"."email_normalized") AND "app"."users"."email_normalized" ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
	CONSTRAINT "phone_present" CHECK ("app"."users"."phone_verified_at" IS NULL OR "app"."users"."phone_e164" IS NOT NULL),
	CONSTRAINT "email_present" CHECK ("app"."users"."email_verified_at" IS NULL OR "app"."users"."email_normalized" IS NOT NULL),
	CONSTRAINT "user_status" CHECK ("app"."users"."status" IN ('pending', 'active', 'suspended', 'disabled')),
	CONSTRAINT "active_verified" CHECK ("app"."users"."status" <> 'active' OR "app"."users"."phone_verified_at" IS NOT NULL OR "app"."users"."email_verified_at" IS NOT NULL),
	CONSTRAINT "user_fields" CHECK (btrim("app"."users"."display_name") <> '' AND "app"."users"."version" > 0)
);
--> statement-breakpoint
ALTER TABLE "app"."audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."auth_challenges" ADD CONSTRAINT "auth_challenges_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "app"."roles"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."user_roles" ADD CONSTRAINT "user_roles_granted_by_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "audit_object" ON "app"."audit_logs" USING btree ("object_type","object_id","created_at");
--> statement-breakpoint
CREATE INDEX "audit_request" ON "app"."audit_logs" USING btree ("request_id");
--> statement-breakpoint
CREATE INDEX "challenges_lookup" ON "app"."auth_challenges" USING btree ("destination_hash","purpose","created_at");
--> statement-breakpoint
CREATE INDEX "sessions_by_user" ON "app"."sessions" USING btree ("user_id","expires_at") WHERE "app"."sessions"."revoked_at" IS NULL;
--> statement-breakpoint
CREATE INDEX "user_roles_role" ON "app"."user_roles" USING btree ("role_id");
--> statement-breakpoint
CREATE POLICY "read_memberships" ON "app"."user_roles" AS PERMISSIVE FOR SELECT TO public USING (true);
--> statement-breakpoint
CREATE POLICY "public_registration" ON "app"."user_roles" AS PERMISSIVE FOR INSERT TO public WITH CHECK (granted_by IS NULL AND role_id IN
      (SELECT id FROM app.roles WHERE code = 'customer'));
--> statement-breakpoint
INSERT INTO app.roles (code) VALUES ('customer'), ('mitra'), ('hr'), ('admin');
--> statement-breakpoint
CREATE FUNCTION app.update_identity() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.phone_e164 IS DISTINCT FROM NEW.phone_e164 THEN
    NEW.phone_verified_at := NULL;
  END IF;
  IF OLD.email_normalized IS DISTINCT FROM NEW.email_normalized THEN
    NEW.email_verified_at := NULL;
  END IF;
  NEW.version := OLD.version + 1;
  NEW.updated_at := clock_timestamp();
  RETURN NEW;
END
$$;
--> statement-breakpoint
CREATE TRIGGER update_identity BEFORE UPDATE ON app.users
FOR EACH ROW EXECUTE FUNCTION app.update_identity();
--> statement-breakpoint
CREATE FUNCTION app.guard_session() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.revoked_at IS NOT NULL OR NEW.revoked_at IS NULL THEN
    RAISE EXCEPTION 'Session revocation is final' USING ERRCODE = '23514';
  END IF;
  NEW.revoked_at := clock_timestamp();
  RETURN NEW;
END
$$;
--> statement-breakpoint
CREATE TRIGGER guard_session BEFORE UPDATE ON app.sessions
FOR EACH ROW EXECUTE FUNCTION app.guard_session();
--> statement-breakpoint
CREATE FUNCTION app.guard_challenge() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.consumed_at IS NOT NULL OR OLD.attempts >= OLD.max_attempts
     OR OLD.expires_at <= clock_timestamp()
     OR NEW.attempts NOT BETWEEN OLD.attempts AND OLD.attempts + 1 THEN
    RAISE EXCEPTION 'Challenge unavailable' USING ERRCODE = '23514';
  END IF;
  IF NEW.consumed_at IS NOT NULL THEN
    NEW.consumed_at := clock_timestamp();
  END IF;
  RETURN NEW;
END
$$;
--> statement-breakpoint
CREATE TRIGGER guard_challenge BEFORE UPDATE ON app.auth_challenges
FOR EACH ROW EXECUTE FUNCTION app.guard_challenge();
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', runtime);
  EXECUTE format('GRANT SELECT ON app.roles TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT (user_id,role_id) ON app.user_roles TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT (phone_e164,email_normalized,display_name),
    UPDATE (phone_e164,email_normalized,display_name,status,phone_verified_at,email_verified_at)
    ON app.users TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT (user_id,token_hash,expires_at), UPDATE (revoked_at)
    ON app.sessions TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT (user_id,purpose,channel,destination_hash,provider_ref,max_attempts,expires_at),
    UPDATE (attempts,consumed_at) ON app.auth_challenges TO %I', runtime);
  EXECUTE format('GRANT INSERT (actor_id,action,object_type,object_id,request_id,outcome,reason_code)
    ON app.audit_logs TO %I', runtime);
END
$permissions$;
--> statement-breakpoint
CREATE TABLE "app"."customer_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"preferred_name" text NOT NULL,
  CONSTRAINT "valid_name" CHECK (length(trim("app"."customer_profiles"."preferred_name")) between 1 and 60)
);
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (user_id,preferred_name), UPDATE (preferred_name) ON app.customer_profiles TO %I',
    current_setting('rapihin.app_role'));
END $permissions$;
--> statement-breakpoint
CREATE TABLE "app"."training_materials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"version" integer NOT NULL,
	"content" text NOT NULL,
	"required" boolean NOT NULL,
	CONSTRAINT "training_materials_code_version_unique" UNIQUE("code","version")
);
--> statement-breakpoint
CREATE TABLE "app"."partner_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"experience" text NOT NULL,
	"vehicle" text NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"status" text DEFAULT 'verifikasi' NOT NULL,
	CONSTRAINT "profile_fields" CHECK ("app"."partner_profiles"."revision">0 AND length(trim("app"."partner_profiles"."experience")) between 1 and 300
    AND length(trim("app"."partner_profiles"."vehicle")) between 1 and 60),
	CONSTRAINT "partner_status" CHECK ("app"."partner_profiles"."status" IN ('verifikasi','revisi','ditolak','training','aktif','ditangguhkan'))
);
--> statement-breakpoint
CREATE TABLE "app"."training_progress" (
	"partner_id" uuid NOT NULL,
	"material_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "training_progress_partner_id_material_id_pk" PRIMARY KEY("partner_id","material_id")
);
--> statement-breakpoint
CREATE TABLE "app"."hr_verifications" (
	"partner_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"reviewer_id" uuid NOT NULL,
	"decision" text NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "hr_verifications_partner_id_revision_pk" PRIMARY KEY("partner_id","revision"),
	CONSTRAINT "review_valid" CHECK ("app"."hr_verifications"."reviewer_id"<>"app"."hr_verifications"."partner_id" AND "app"."hr_verifications"."revision">0
    AND "app"."hr_verifications"."decision" IN ('revisi','ditolak','training') AND length(trim("app"."hr_verifications"."reason")) between 1 and 300)
);
--> statement-breakpoint
ALTER TABLE "app"."customer_profiles" ADD CONSTRAINT "customer_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."partner_profiles" ADD CONSTRAINT "partner_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."training_progress" ADD CONSTRAINT "training_progress_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."training_progress" ADD CONSTRAINT "training_progress_material_id_training_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "app"."training_materials"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."hr_verifications" ADD CONSTRAINT "hr_verifications_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."hr_verifications" ADD CONSTRAINT "hr_verifications_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "review_queue" ON "app"."partner_profiles" USING btree ("status","user_id");
--> statement-breakpoint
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
ALTER TABLE "app"."addresses" ADD CONSTRAINT "addresses_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."addresses" ADD CONSTRAINT "addresses_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."partner_availability" ADD CONSTRAINT "partner_availability_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."partner_service_areas" ADD CONSTRAINT "partner_service_areas_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."partner_service_areas" ADD CONSTRAINT "partner_service_areas_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "customer_main_address" ON "app"."addresses" USING btree ("customer_id") WHERE "app"."addresses"."is_main" AND "app"."addresses"."archived_at" IS NULL;
--> statement-breakpoint
CREATE INDEX "customer_addresses" ON "app"."addresses" USING btree ("customer_id");
--> statement-breakpoint
CREATE INDEX "partners_by_area" ON "app"."partner_service_areas" USING btree ("area_id","partner_id");
--> statement-breakpoint
CREATE TABLE "app"."order_status_histories" (
	"order_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"actor_id" uuid NOT NULL,
	"from_status" text,
	"to_status" text NOT NULL,
	"reason" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "order_status_histories_order_id_version_pk" PRIMARY KEY("order_id","version")
);
--> statement-breakpoint
CREATE TABLE "app"."order_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"name" text NOT NULL,
	"tariff_id" uuid NOT NULL,
	"unit" text NOT NULL,
	"rate" bigint NOT NULL,
	"minimum" integer NOT NULL,
	"delivery" bigint NOT NULL,
	"commission_bps" integer NOT NULL,
	"amount" integer NOT NULL,
	"estimate" bigint NOT NULL,
	CONSTRAINT "order_items_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "item_valid" CHECK ("app"."order_items"."estimate">0 AND "app"."order_items"."rate">0 AND "app"."order_items"."minimum">0 AND "app"."order_items"."delivery">=0 AND
  (("app"."order_items"."unit"='kg' AND "app"."order_items"."amount" BETWEEN 500 AND 30000 AND "app"."order_items"."amount"%100=0)
    OR ("app"."order_items"."unit"='pcs' AND "app"."order_items"."amount">0)))
);
--> statement-breakpoint
CREATE TABLE "app"."orders" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"public_code" text NOT NULL,
	"customer_id" uuid NOT NULL,
	"area_id" uuid NOT NULL,
	"address_id" uuid NOT NULL,
	"address_snapshot" jsonb NOT NULL,
	"perfume_id" uuid NOT NULL,
	"perfume_name" text NOT NULL,
	"slot_start" timestamp with time zone NOT NULL,
	"slot_end" timestamp with time zone NOT NULL,
	"status" text DEFAULT 'requested' NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "orders_public_code_unique" UNIQUE("public_code"),
	CONSTRAINT "orders_request" UNIQUE("customer_id","idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "app"."perfume_options" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "perfume_options_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "app"."services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "services_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "app"."tariffs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_id" uuid NOT NULL,
	"area_id" uuid NOT NULL,
	"unit" text NOT NULL,
	"rate" bigint NOT NULL,
	"minimum" integer NOT NULL,
	"delivery" bigint NOT NULL,
	"commission_bps" integer NOT NULL,
	"valid_from" timestamp with time zone NOT NULL,
	"valid_until" timestamp with time zone,
	CONSTRAINT "tariff_valid" CHECK ("app"."tariffs"."unit" IN ('kg','pcs') AND "app"."tariffs"."rate">0 AND "app"."tariffs"."minimum">0
    AND "app"."tariffs"."delivery">=0 AND "app"."tariffs"."commission_bps" BETWEEN 0 AND 10000 AND "app"."tariffs"."valid_from"<"app"."tariffs"."valid_until")
);
--> statement-breakpoint
ALTER TABLE "app"."order_status_histories" ADD CONSTRAINT "order_status_histories_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_status_histories" ADD CONSTRAINT "order_status_histories_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "order_items_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "app"."services"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "order_items_tariff_id_tariffs_id_fk" FOREIGN KEY ("tariff_id") REFERENCES "app"."tariffs"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_address_id_addresses_id_fk" FOREIGN KEY ("address_id") REFERENCES "app"."addresses"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "orders_perfume_id_perfume_options_id_fk" FOREIGN KEY ("perfume_id") REFERENCES "app"."perfume_options"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."tariffs" ADD CONSTRAINT "tariffs_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "app"."services"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."tariffs" ADD CONSTRAINT "tariffs_area_id_service_areas_id_fk" FOREIGN KEY ("area_id") REFERENCES "app"."service_areas"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "customer_orders" ON "app"."orders" USING btree ("customer_id","created_at");
--> statement-breakpoint
ALTER TABLE app.tariffs ADD CONSTRAINT tariff_periods EXCLUDE USING gist
 (service_id WITH =, area_id WITH =, unit WITH =, tstzrange(valid_from,valid_until,'[)') WITH &&);
--> statement-breakpoint
ALTER TABLE app.addresses ADD CONSTRAINT address_owner UNIQUE(id,customer_id);
--> statement-breakpoint
ALTER TABLE app.orders ADD CONSTRAINT order_address_owner FOREIGN KEY(address_id,customer_id)
 REFERENCES app.addresses(id,customer_id);
--> statement-breakpoint
CREATE TABLE "app"."order_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"offer_id" uuid NOT NULL,
	"accepted_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ended_at" timestamp with time zone,
	"end_reason" text,
	CONSTRAINT "order_assignments_offer_id_unique" UNIQUE("offer_id")
);
--> statement-breakpoint
CREATE TABLE "app"."order_offers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"state" text DEFAULT 'pending' NOT NULL,
	"responded_at" timestamp with time zone,
	CONSTRAINT "offer_valid" CHECK ("app"."order_offers"."expires_at">"app"."order_offers"."created_at" AND "app"."order_offers"."state" IN ('pending','accepted','declined','expired','closed'))
);
--> statement-breakpoint
ALTER TABLE "app"."order_assignments" ADD CONSTRAINT "order_assignments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_assignments" ADD CONSTRAINT "order_assignments_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_assignments" ADD CONSTRAINT "order_assignments_offer_id_order_offers_id_fk" FOREIGN KEY ("offer_id") REFERENCES "app"."order_offers"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_offers" ADD CONSTRAINT "order_offers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_offers" ADD CONSTRAINT "order_offers_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "one_order_assignment" ON "app"."order_assignments" USING btree ("order_id") WHERE "app"."order_assignments"."ended_at" IS NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "one_partner_assignment" ON "app"."order_assignments" USING btree ("partner_id") WHERE "app"."order_assignments"."ended_at" IS NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "one_pending_offer" ON "app"."order_offers" USING btree ("order_id","partner_id") WHERE "app"."order_offers"."state"='pending';
--> statement-breakpoint
CREATE INDEX "partner_inbox" ON "app"."order_offers" USING btree ("partner_id","state","expires_at");
--> statement-breakpoint
ALTER TABLE "app"."order_items" ADD CONSTRAINT "item_order_id" UNIQUE("order_id","id");
--> statement-breakpoint
CREATE TABLE "app"."order_weight_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"item_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"unit" text NOT NULL,
	"amount" integer NOT NULL,
	CONSTRAINT "measurement_revision" UNIQUE("order_id","revision"),
	CONSTRAINT "measurement_source" UNIQUE("order_id","id","revision"),
	CONSTRAINT "measurement_valid" CHECK ("app"."order_weight_records"."revision">0 AND (("app"."order_weight_records"."unit"='kg' AND "app"."order_weight_records"."amount" BETWEEN 500 AND 30000
    AND "app"."order_weight_records"."amount"%100=0) OR ("app"."order_weight_records"."unit"='pcs' AND "app"."order_weight_records"."amount">0)))
);
--> statement-breakpoint
CREATE TABLE "app"."order_quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"measurement_id" uuid NOT NULL,
	"subtotal" bigint NOT NULL,
	"delivery" bigint NOT NULL,
	"total" bigint NOT NULL,
	"decision" text DEFAULT 'pending' NOT NULL,
	"decided_at" timestamp with time zone,
	"decided_by" uuid,
	"reason" text,
	CONSTRAINT "quote_revision" UNIQUE("order_id","revision"),
	CONSTRAINT "quote_order_id" UNIQUE("order_id","id"),
	CONSTRAINT "quote_amounts" CHECK ("app"."order_quotes"."subtotal">0 AND "app"."order_quotes"."delivery">=0 AND "app"."order_quotes"."total"="app"."order_quotes"."subtotal"+"app"."order_quotes"."delivery"),
	CONSTRAINT "quote_decision" CHECK (("app"."order_quotes"."decision"='pending' AND "app"."order_quotes"."decided_at" IS NULL AND "app"."order_quotes"."decided_by" IS NULL AND "app"."order_quotes"."reason" IS NULL)
    OR ("app"."order_quotes"."decided_at" IS NOT NULL AND "app"."order_quotes"."decided_by" IS NOT NULL AND
      (("app"."order_quotes"."decision"='approved' AND "app"."order_quotes"."reason" IS NULL) OR
       ("app"."order_quotes"."decision"='disputed' AND "app"."order_quotes"."reason" IS NOT NULL AND length(trim("app"."order_quotes"."reason")) BETWEEN 1 AND 300))))
);
--> statement-breakpoint
ALTER TABLE "app"."order_weight_records" ADD CONSTRAINT "order_weight_records_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_weight_records" ADD CONSTRAINT "order_weight_records_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_weight_records" ADD CONSTRAINT "order_weight_records_order_id_item_id_order_items_order_id_id_fk" FOREIGN KEY ("order_id","item_id") REFERENCES "app"."order_items"("order_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_quotes" ADD CONSTRAINT "order_quotes_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_quotes" ADD CONSTRAINT "order_quotes_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."order_quotes" ADD CONSTRAINT "quote_measurement" FOREIGN KEY ("order_id","measurement_id","revision") REFERENCES "app"."order_weight_records"("order_id","id","revision") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "accepted_quote" ON "app"."order_quotes" USING btree ("order_id") WHERE "app"."order_quotes"."decision"='approved';
--> statement-breakpoint
CREATE UNIQUE INDEX "open_quote" ON "app"."order_quotes" USING btree ("order_id") WHERE "app"."order_quotes"."decision"='pending';
--> statement-breakpoint
CREATE FUNCTION app.guard_quote_decision() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.decision <> 'pending' OR NEW.decision = 'pending' THEN
    RAISE EXCEPTION 'A quote decision is final';
  END IF;
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER quote_decision_once BEFORE UPDATE ON app.order_quotes
  FOR EACH ROW EXECUTE FUNCTION app.guard_quote_decision();
--> statement-breakpoint
CREATE TABLE "app"."payment_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" text NOT NULL CHECK (btrim(provider) <> '' AND lower(btrim(provider)) <> 'local'),
	"event_id" uuid NOT NULL,
	"payment_id" uuid,
	"external_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"verified" boolean NOT NULL,
	"outcome" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reported_amount" text NOT NULL,
	"currency" text NOT NULL,
	CONSTRAINT "provider_event" UNIQUE("provider","event_id")
);
--> statement-breakpoint
CREATE TABLE "app"."payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"quote_id" uuid NOT NULL,
	"provider" text NOT NULL CHECK (btrim(provider) <> '' AND lower(btrim(provider)) <> 'local'),
	"external_id" uuid DEFAULT gen_random_uuid() NOT NULL,
	"method" text NOT NULL,
	"amount" bigint NOT NULL,
	"currency" text DEFAULT 'IDR' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"paid_at" timestamp with time zone,
	"applied_at" timestamp with time zone,
	CONSTRAINT "payment_reference" UNIQUE("provider","external_id"),
	CONSTRAINT "payment_terms" CHECK ("app"."payments"."amount">0 AND "app"."payments"."currency"='IDR' AND "app"."payments"."method" IN ('QRIS','VA')
    AND "app"."payments"."expires_at">"app"."payments"."created_at"),
	CONSTRAINT "payment_state" CHECK (("app"."payments"."status" IN ('pending','expired','failed') AND "app"."payments"."paid_at" IS NULL AND "app"."payments"."applied_at" IS NULL)
    OR ("app"."payments"."status"='paid' AND "app"."payments"."paid_at" IS NOT NULL AND "app"."payments"."applied_at" IS NOT NULL)
    OR ("app"."payments"."status"='reconcile' AND "app"."payments"."paid_at" IS NOT NULL AND "app"."payments"."applied_at" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "app"."receipts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_id" uuid NOT NULL,
	"number" text NOT NULL,
	"details" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "receipts_payment_id_unique" UNIQUE("payment_id"),
	CONSTRAINT "receipts_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "app"."payment_events" ADD CONSTRAINT "payment_events_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "app"."payments"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."payments" ADD CONSTRAINT "payments_order_id_quote_id_order_quotes_order_id_id_fk" FOREIGN KEY ("order_id","quote_id") REFERENCES "app"."order_quotes"("order_id","id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."receipts" ADD CONSTRAINT "receipts_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "app"."payments"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "applied_payment" ON "app"."payments" USING btree ("order_id") WHERE "app"."payments"."applied_at" IS NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "pending_payment" ON "app"."payments" USING btree ("order_id") WHERE "app"."payments"."status"='pending';
--> statement-breakpoint
CREATE INDEX payments_order_time ON app.payments(order_id,created_at DESC);
--> statement-breakpoint
CREATE INDEX events_by_payment ON app.payment_events(payment_id);
--> statement-breakpoint
CREATE TABLE "app"."earnings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"order_id" uuid NOT NULL,
	"partner_id" uuid NOT NULL,
	"service_amount" bigint NOT NULL,
	"commission_bps" integer NOT NULL,
	"commission" bigint NOT NULL,
	"net_amount" bigint NOT NULL,
	"status" text DEFAULT 'held' NOT NULL,
	"eligible_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "earnings_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "earning_amounts" CHECK ("app"."earnings"."service_amount">0 AND "app"."earnings"."commission_bps" BETWEEN 0 AND 10000 AND
    "app"."earnings"."commission"=round("app"."earnings"."service_amount"::numeric*"app"."earnings"."commission_bps"/10000) AND "app"."earnings"."net_amount"="app"."earnings"."service_amount"-"app"."earnings"."commission")
);
--> statement-breakpoint
CREATE TABLE "app"."handovers" (
	"order_id" uuid PRIMARY KEY NOT NULL,
	"partner_id" uuid NOT NULL,
	"recipient" text NOT NULL,
	"note" text NOT NULL,
	"delivered_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "handover_partner" UNIQUE("order_id","partner_id"),
	CONSTRAINT "handover_details" CHECK (length(trim("app"."handovers"."recipient")) BETWEEN 1 AND 100 AND length("app"."handovers"."note")<=180)
);
--> statement-breakpoint
ALTER TABLE "app"."earnings" ADD CONSTRAINT "earnings_order_id_partner_id_handovers_order_id_partner_id_fk" FOREIGN KEY ("order_id","partner_id") REFERENCES "app"."handovers"("order_id","partner_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."handovers" ADD CONSTRAINT "handovers_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."orders"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."handovers" ADD CONSTRAINT "handovers_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "partner_earnings" ON "app"."earnings" USING btree ("partner_id","created_at");
--> statement-breakpoint
ALTER TABLE "app"."orders" ADD CONSTRAINT "order_valid" CHECK ("app"."orders"."slot_start"<"app"."orders"."slot_end" AND "app"."orders"."version">0 AND "app"."orders"."status" IN
    ('requested','accepted','pickup','review','disputed','payment','paid','ironing','ready','returning','delivered','cancelled'));
--> statement-breakpoint
CREATE TABLE "app"."wallet_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wallet_id" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"kind" text NOT NULL,
	"earning_id" uuid,
	"withdrawal_id" uuid,
	"available_delta" bigint NOT NULL,
	"held_delta" bigint NOT NULL,
	CONSTRAINT "earning_event" UNIQUE("earning_id","kind"),
	CONSTRAINT "transfer_event" UNIQUE("withdrawal_id","kind"),
	CONSTRAINT "ledger_source" CHECK (("app"."wallet_transactions"."kind" IN ('earned','release') AND "app"."wallet_transactions"."earning_id" IS NOT NULL AND "app"."wallet_transactions"."withdrawal_id" IS NULL)
    OR ("app"."wallet_transactions"."kind" IN ('reserve','failed','paid') AND "app"."wallet_transactions"."withdrawal_id" IS NOT NULL AND "app"."wallet_transactions"."earning_id" IS NULL)),
	CONSTRAINT "ledger_deltas" CHECK (("app"."wallet_transactions"."kind"='earned' AND "app"."wallet_transactions"."available_delta"=0 AND "app"."wallet_transactions"."held_delta">=0)
    OR ("app"."wallet_transactions"."kind" IN ('release','failed') AND "app"."wallet_transactions"."available_delta">0 AND "app"."wallet_transactions"."available_delta"=-"app"."wallet_transactions"."held_delta")
    OR ("app"."wallet_transactions"."kind"='reserve' AND "app"."wallet_transactions"."available_delta"<0 AND "app"."wallet_transactions"."available_delta"=-"app"."wallet_transactions"."held_delta")
    OR ("app"."wallet_transactions"."kind"='paid' AND "app"."wallet_transactions"."available_delta"=0 AND "app"."wallet_transactions"."held_delta"<0))
);
--> statement-breakpoint
CREATE TABLE "app"."wallets" (
	"partner_id" uuid PRIMARY KEY NOT NULL,
	"currency" text DEFAULT 'IDR' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallet_idr" CHECK ("app"."wallets"."currency"='IDR')
);
--> statement-breakpoint
CREATE TABLE "app"."withdrawal_items" (
	"withdrawal_id" uuid NOT NULL,
	"earning_id" uuid NOT NULL,
	"released_at" timestamp with time zone,
	CONSTRAINT "withdrawal_items_withdrawal_id_earning_id_pk" PRIMARY KEY("withdrawal_id","earning_id")
);
--> statement-breakpoint
CREATE TABLE "app"."withdrawals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"wallet_id" uuid NOT NULL,
	"amount" bigint NOT NULL,
	"request_key" uuid NOT NULL,
	"transfer_ref" uuid DEFAULT gen_random_uuid() NOT NULL,
	"destination" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "withdrawals_transfer_ref_unique" UNIQUE("transfer_ref"),
	CONSTRAINT "withdrawal_key" UNIQUE("wallet_id","request_key"),
	CONSTRAINT "transfer_destination" CHECK (amount > 0 AND btrim(destination) <> '' AND upper(btrim(destination)) <> 'SIM-LOCAL'),
	CONSTRAINT "transfer_state" CHECK (("app"."withdrawals"."status" IN ('pending','unknown') AND "app"."withdrawals"."finished_at" IS NULL)
    OR ("app"."withdrawals"."status" IN ('failed','paid') AND "app"."withdrawals"."finished_at" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "app"."wallet_transactions" ADD CONSTRAINT "wallet_transactions_wallet_id_wallets_partner_id_fk" FOREIGN KEY ("wallet_id") REFERENCES "app"."wallets"("partner_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."wallet_transactions" ADD CONSTRAINT "wallet_transactions_earning_id_earnings_id_fk" FOREIGN KEY ("earning_id") REFERENCES "app"."earnings"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."wallet_transactions" ADD CONSTRAINT "wallet_transactions_withdrawal_id_withdrawals_id_fk" FOREIGN KEY ("withdrawal_id") REFERENCES "app"."withdrawals"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."wallets" ADD CONSTRAINT "wallets_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."withdrawal_items" ADD CONSTRAINT "withdrawal_items_withdrawal_id_withdrawals_id_fk" FOREIGN KEY ("withdrawal_id") REFERENCES "app"."withdrawals"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."withdrawal_items" ADD CONSTRAINT "withdrawal_items_earning_id_earnings_id_fk" FOREIGN KEY ("earning_id") REFERENCES "app"."earnings"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."withdrawals" ADD CONSTRAINT "withdrawals_wallet_id_wallets_partner_id_fk" FOREIGN KEY ("wallet_id") REFERENCES "app"."wallets"("partner_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "wallet_history" ON "app"."wallet_transactions" USING btree ("wallet_id","created_at","id");
--> statement-breakpoint
CREATE UNIQUE INDEX "one_transfer_result" ON "app"."wallet_transactions" USING btree ("withdrawal_id") WHERE "app"."wallet_transactions"."kind" IN ('failed','paid');
--> statement-breakpoint
CREATE UNIQUE INDEX "allocated_earning" ON "app"."withdrawal_items" USING btree ("earning_id") WHERE "app"."withdrawal_items"."released_at" IS NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_transfer" ON "app"."withdrawals" USING btree ("wallet_id") WHERE "app"."withdrawals"."status" IN ('pending','unknown');
--> statement-breakpoint
ALTER TABLE "app"."earnings" ADD CONSTRAINT "earning_state" CHECK (("app"."earnings"."status"='held' AND "app"."earnings"."eligible_at" IS NULL) OR
    ("app"."earnings"."status" IN ('available','reserved','paid') AND "app"."earnings"."eligible_at" IS NOT NULL));
--> statement-breakpoint
CREATE FUNCTION app.credit_earning() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO app.wallets(partner_id) VALUES (NEW.partner_id) ON CONFLICT DO NOTHING;
  INSERT INTO app.wallet_transactions(wallet_id,earning_id,kind,available_delta,held_delta)
    VALUES (NEW.partner_id,NEW.id,'earned',0,NEW.net_amount);
  RETURN NEW;
END $$;
--> statement-breakpoint
CREATE TRIGGER credit_earning AFTER INSERT ON app.earnings FOR EACH ROW EXECUTE FUNCTION app.credit_earning();
--> statement-breakpoint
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
ALTER TABLE "app"."complaints" ADD CONSTRAINT "complaints_order_id_handovers_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."handovers"("order_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."complaints" ADD CONSTRAINT "complaints_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."complaints" ADD CONSTRAINT "complaints_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."ratings" ADD CONSTRAINT "ratings_order_id_handovers_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."handovers"("order_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."ratings" ADD CONSTRAINT "ratings_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE INDEX "complaint_queue" ON "app"."complaints" USING btree ("status","created_at");
--> statement-breakpoint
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
ALTER TABLE "app"."rating_moderations" ADD CONSTRAINT "rating_moderations_order_id_ratings_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."ratings"("order_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."rating_moderations" ADD CONSTRAINT "rating_moderations_admin_id_users_id_fk" FOREIGN KEY ("admin_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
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
ALTER TABLE "app"."complaint_events" ADD CONSTRAINT "complaint_events_order_id_complaints_order_id_fk" FOREIGN KEY ("order_id") REFERENCES "app"."complaints"("order_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."complaint_events" ADD CONSTRAINT "complaint_events_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE TABLE "app"."chat_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"assignment_id" uuid,
	"complaint_id" uuid,
	"sender_id" uuid NOT NULL,
	"client_key" uuid NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "assignment_message" UNIQUE("assignment_id","sender_id","client_key"),
	CONSTRAINT "support_message" UNIQUE("complaint_id","sender_id","client_key"),
	CONSTRAINT "chat_target" CHECK (num_nonnulls("app"."chat_messages"."assignment_id","app"."chat_messages"."complaint_id")=1 AND length(trim("app"."chat_messages"."message")) BETWEEN 1 AND 500)
);
--> statement-breakpoint
ALTER TABLE "app"."chat_messages" ADD CONSTRAINT "chat_messages_assignment_id_order_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "app"."order_assignments"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."chat_messages" ADD CONSTRAINT "chat_messages_complaint_id_complaints_order_id_fk" FOREIGN KEY ("complaint_id") REFERENCES "app"."complaints"("order_id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "app"."chat_messages" ADD CONSTRAINT "chat_messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
