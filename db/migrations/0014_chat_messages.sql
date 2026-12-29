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
ALTER TABLE "app"."chat_messages" ADD CONSTRAINT "chat_messages_assignment_id_order_assignments_id_fk" FOREIGN KEY ("assignment_id") REFERENCES "app"."order_assignments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."chat_messages" ADD CONSTRAINT "chat_messages_complaint_id_complaints_order_id_fk" FOREIGN KEY ("complaint_id") REFERENCES "app"."complaints"("order_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "app"."chat_messages" ADD CONSTRAINT "chat_messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "app"."users"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
DO $permissions$
BEGIN
  EXECUTE format('GRANT SELECT, INSERT (assignment_id,complaint_id,sender_id,client_key,message) ON app.chat_messages TO %I',current_setting('rapihin.app_role'));
END $permissions$;
