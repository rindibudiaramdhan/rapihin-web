CREATE TABLE "app"."customer_profiles" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"preferred_name" text NOT NULL,
	CONSTRAINT "valid_name" CHECK (length(trim("app"."customer_profiles"."preferred_name")) between 1 and 60)
);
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
ALTER TABLE "app"."customer_profiles" ADD CONSTRAINT "customer_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."partner_profiles" ADD CONSTRAINT "partner_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."training_progress" ADD CONSTRAINT "training_progress_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."training_progress" ADD CONSTRAINT "training_progress_material_id_training_materials_id_fk" FOREIGN KEY ("material_id") REFERENCES "app"."training_materials"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."hr_verifications" ADD CONSTRAINT "hr_verifications_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."hr_verifications" ADD CONSTRAINT "hr_verifications_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "review_queue" ON "app"."partner_profiles" USING btree ("status","user_id");
--> statement-breakpoint
INSERT INTO app.training_materials(code,version,content,required) VALUES
('local-intro',1,'Periksa label perawatan sebelum menyetrika. Pisahkan pakaian tiap pelanggan dan laporkan kerusakan sebelum bekerja.',true);
--> statement-breakpoint
DO $permissions$
DECLARE
  runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT, UPDATE (preferred_name) ON app.customer_profiles TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT (user_id,experience,vehicle), UPDATE (experience,vehicle,status,revision)
    ON app.partner_profiles TO %I', runtime);
  EXECUTE format('GRANT SELECT, INSERT ON app.hr_verifications, app.training_progress TO %I', runtime);
  EXECUTE format('GRANT SELECT ON app.training_materials TO %I', runtime);
END
$permissions$;
