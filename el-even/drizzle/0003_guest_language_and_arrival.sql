ALTER TABLE "bookings" ADD COLUMN "arrival_window" text;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "occasion" text;--> statement-breakpoint
ALTER TABLE "bookings" ADD COLUMN "locale" text DEFAULT 'en' NOT NULL;--> statement-breakpoint
ALTER TABLE "tickets" ADD COLUMN "locale" text DEFAULT 'en' NOT NULL;