CREATE TABLE "review_progress" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"track" text NOT NULL,
	"item_key" text NOT NULL,
	"status" text DEFAULT 'not_started' NOT NULL,
	"note" text,
	"url" text,
	"name" text,
	"subject_key" text,
	"section_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "review_progress" ADD CONSTRAINT "review_progress_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "review_progress_user_item_idx" ON "review_progress" USING btree ("user_id","item_key");--> statement-breakpoint
CREATE INDEX "review_progress_user_track_idx" ON "review_progress" USING btree ("user_id","track");