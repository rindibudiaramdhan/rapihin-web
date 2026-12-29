CREATE SCHEMA IF NOT EXISTS "app";
--> statement-breakpoint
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
ALTER TABLE "app"."user_roles" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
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
ALTER TABLE "app"."audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."auth_challenges" ADD CONSTRAINT "auth_challenges_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "app"."roles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."user_roles" ADD CONSTRAINT "user_roles_granted_by_users_id_fk" FOREIGN KEY ("granted_by") REFERENCES "app"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_object" ON "app"."audit_logs" USING btree ("object_type","object_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_request" ON "app"."audit_logs" USING btree ("request_id");--> statement-breakpoint
CREATE INDEX "challenges_lookup" ON "app"."auth_challenges" USING btree ("destination_hash","purpose","created_at");--> statement-breakpoint
CREATE INDEX "sessions_by_user" ON "app"."sessions" USING btree ("user_id","expires_at") WHERE "app"."sessions"."revoked_at" IS NULL;--> statement-breakpoint
CREATE INDEX "user_roles_role" ON "app"."user_roles" USING btree ("role_id");--> statement-breakpoint
CREATE POLICY "read_memberships" ON "app"."user_roles" AS PERMISSIVE FOR SELECT TO public USING (true);--> statement-breakpoint
CREATE POLICY "public_registration" ON "app"."user_roles" AS PERMISSIVE FOR INSERT TO public WITH CHECK (granted_by IS NULL AND role_id IN
      (SELECT id FROM app.roles WHERE code IN ('customer', 'mitra')));
--> statement-breakpoint
INSERT INTO app.roles (code) VALUES ('customer'), ('mitra'), ('hr'), ('admin');
--> statement-breakpoint
-- An old verification must not carry over when contact details change.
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
-- The runner supplies the target-specific role on the same connection.
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT USAGE ON SCHEMA app TO %I', runtime);
  EXECUTE format('GRANT SELECT ON app.roles TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT ON app.user_roles TO %I', runtime);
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
