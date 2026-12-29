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
	"destination" text DEFAULT 'SIM-LOCAL' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "withdrawals_transfer_ref_unique" UNIQUE("transfer_ref"),
	CONSTRAINT "withdrawal_key" UNIQUE("wallet_id","request_key"),
	CONSTRAINT "transfer_local" CHECK ("app"."withdrawals"."amount">0 AND "app"."withdrawals"."destination"='SIM-LOCAL'),
	CONSTRAINT "transfer_state" CHECK (("app"."withdrawals"."status" IN ('pending','unknown') AND "app"."withdrawals"."finished_at" IS NULL)
    OR ("app"."withdrawals"."status" IN ('failed','paid') AND "app"."withdrawals"."finished_at" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "app"."earnings" DROP CONSTRAINT "held_earning";--> statement-breakpoint
ALTER TABLE "app"."wallet_transactions" ADD CONSTRAINT "wallet_transactions_wallet_id_wallets_partner_id_fk" FOREIGN KEY ("wallet_id") REFERENCES "app"."wallets"("partner_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."wallet_transactions" ADD CONSTRAINT "wallet_transactions_earning_id_earnings_id_fk" FOREIGN KEY ("earning_id") REFERENCES "app"."earnings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."wallet_transactions" ADD CONSTRAINT "wallet_transactions_withdrawal_id_withdrawals_id_fk" FOREIGN KEY ("withdrawal_id") REFERENCES "app"."withdrawals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."wallets" ADD CONSTRAINT "wallets_partner_id_partner_profiles_user_id_fk" FOREIGN KEY ("partner_id") REFERENCES "app"."partner_profiles"("user_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."withdrawal_items" ADD CONSTRAINT "withdrawal_items_withdrawal_id_withdrawals_id_fk" FOREIGN KEY ("withdrawal_id") REFERENCES "app"."withdrawals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."withdrawal_items" ADD CONSTRAINT "withdrawal_items_earning_id_earnings_id_fk" FOREIGN KEY ("earning_id") REFERENCES "app"."earnings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."withdrawals" ADD CONSTRAINT "withdrawals_wallet_id_wallets_partner_id_fk" FOREIGN KEY ("wallet_id") REFERENCES "app"."wallets"("partner_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "wallet_history" ON "app"."wallet_transactions" USING btree ("wallet_id","created_at","id");--> statement-breakpoint
CREATE UNIQUE INDEX "one_transfer_result" ON "app"."wallet_transactions" USING btree ("withdrawal_id") WHERE "app"."wallet_transactions"."kind" IN ('failed','paid');--> statement-breakpoint
CREATE UNIQUE INDEX "allocated_earning" ON "app"."withdrawal_items" USING btree ("earning_id") WHERE "app"."withdrawal_items"."released_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "one_open_transfer" ON "app"."withdrawals" USING btree ("wallet_id") WHERE "app"."withdrawals"."status" IN ('pending','unknown');--> statement-breakpoint
ALTER TABLE "app"."earnings" ADD CONSTRAINT "earning_state" CHECK (("app"."earnings"."status"='held' AND "app"."earnings"."eligible_at" IS NULL) OR
    ("app"."earnings"."status" IN ('available','reserved','paid') AND "app"."earnings"."eligible_at" IS NOT NULL));
--> statement-breakpoint
INSERT INTO app.wallets(partner_id) SELECT DISTINCT partner_id FROM app.earnings;
--> statement-breakpoint
INSERT INTO app.wallet_transactions(wallet_id,earning_id,kind,available_delta,held_delta,created_at)
SELECT partner_id,id,'earned',0,net_amount,created_at FROM app.earnings;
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
DO $permissions$
DECLARE runtime text := current_setting('rapihin.app_role');
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (partner_id) ON app.wallets TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (wallet_id,earning_id,withdrawal_id,kind,available_delta,held_delta)
    ON app.wallet_transactions TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (wallet_id,amount,request_key), UPDATE(status,finished_at)
    ON app.withdrawals TO %I',runtime);
  EXECUTE format('GRANT SELECT, INSERT (withdrawal_id,earning_id), UPDATE(released_at)
    ON app.withdrawal_items TO %I',runtime);
  EXECUTE format('GRANT UPDATE(status,eligible_at) ON app.earnings TO %I',runtime);
END $permissions$;
