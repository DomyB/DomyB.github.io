-- El-Even is one house with rooms, not a collection of apartments. The three
-- sample units created under the old names are carried over to the rooms that
-- replace them, with their rates, bookings, blocks and requests. On a database
-- that never had the old units, every statement here does nothing.
--> statement-breakpoint
INSERT INTO "units" ("id", "name", "nightly_rate_cents", "min_nights", "max_guests", "bookable", "housekeeping", "housekeeping_note", "housekeeping_at", "housekeeping_by")
SELECT 'il-giardino', 'Il Giardino', "nightly_rate_cents", "min_nights", "max_guests", "bookable", "housekeeping", "housekeeping_note", "housekeeping_at", "housekeeping_by"
FROM "units" WHERE "id" = 'apartment-a'
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
UPDATE "bookings" SET "unit_id" = 'il-giardino' WHERE "unit_id" = 'apartment-a';
--> statement-breakpoint
UPDATE "blocks" SET "unit_id" = 'il-giardino' WHERE "unit_id" = 'apartment-a';
--> statement-breakpoint
UPDATE "tickets" SET "unit_id" = 'il-giardino' WHERE "unit_id" = 'apartment-a';
--> statement-breakpoint
DELETE FROM "units" WHERE "id" = 'apartment-a';
--> statement-breakpoint
INSERT INTO "units" ("id", "name", "nightly_rate_cents", "min_nights", "max_guests", "bookable", "housekeeping", "housekeeping_note", "housekeeping_at", "housekeeping_by")
SELECT 'la-loggia', 'La Loggia', "nightly_rate_cents", "min_nights", "max_guests", "bookable", "housekeeping", "housekeeping_note", "housekeeping_at", "housekeeping_by"
FROM "units" WHERE "id" = 'apartment-b'
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
UPDATE "bookings" SET "unit_id" = 'la-loggia' WHERE "unit_id" = 'apartment-b';
--> statement-breakpoint
UPDATE "blocks" SET "unit_id" = 'la-loggia' WHERE "unit_id" = 'apartment-b';
--> statement-breakpoint
UPDATE "tickets" SET "unit_id" = 'la-loggia' WHERE "unit_id" = 'apartment-b';
--> statement-breakpoint
DELETE FROM "units" WHERE "id" = 'apartment-b';
--> statement-breakpoint
INSERT INTO "units" ("id", "name", "nightly_rate_cents", "min_nights", "max_guests", "bookable", "housekeeping", "housekeeping_note", "housekeeping_at", "housekeeping_by")
SELECT 'piano-nobile', 'Piano Nobile', "nightly_rate_cents", "min_nights", "max_guests", "bookable", "housekeeping", "housekeeping_note", "housekeeping_at", "housekeeping_by"
FROM "units" WHERE "id" = 'apartment-c'
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
UPDATE "bookings" SET "unit_id" = 'piano-nobile' WHERE "unit_id" = 'apartment-c';
--> statement-breakpoint
UPDATE "blocks" SET "unit_id" = 'piano-nobile' WHERE "unit_id" = 'apartment-c';
--> statement-breakpoint
UPDATE "tickets" SET "unit_id" = 'piano-nobile' WHERE "unit_id" = 'apartment-c';
--> statement-breakpoint
DELETE FROM "units" WHERE "id" = 'apartment-c';
