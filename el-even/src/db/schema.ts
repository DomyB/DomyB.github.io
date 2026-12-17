import { sql } from "drizzle-orm";
import { bigint, boolean, index, integer, pgTable, text, uniqueIndex } from "drizzle-orm/pg-core";

/* All money is integer euro cents. All stay dates are ISO "YYYY-MM-DD" strings
   in the property's local calendar. Timestamps are epoch milliseconds. */

export const ROLES = ["guest", "cleaner", "server", "manager", "owner"] as const;
export type Role = (typeof ROLES)[number];

export const BOOKING_STATUSES = [
  "pending", // held, awaiting payment or confirmation by the property
  "confirmed",
  "checked_in",
  "checked_out",
  "cancelled",
  "expired", // the hold lapsed before payment
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** "arrange": no payment method is set up yet, the team contacts the guest. */
export const PAYMENT_CHOICES = ["online", "bank_transfer", "on_arrival", "arrange"] as const;
export type PaymentChoice = (typeof PAYMENT_CHOICES)[number];

export const PAYMENT_METHODS = ["stripe", "bank_transfer", "cash", "card_terminal", "other"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const TICKET_KINDS = ["service", "complaint", "enquiry"] as const;
export type TicketKind = (typeof TICKET_KINDS)[number];

export const DEPARTMENTS = ["service", "housekeeping", "maintenance", "front_desk"] as const;
export type Department = (typeof DEPARTMENTS)[number];

export const TICKET_STATUSES = ["open", "in_progress", "done", "closed"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const HOUSEKEEPING_STATUSES = ["clean", "dirty", "cleaning", "inspect", "out_of_order"] as const;
export type HousekeepingStatus = (typeof HOUSEKEEPING_STATUSES)[number];

const now = sql`(extract(epoch from now()) * 1000)::bigint`;

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  phone: text("phone"),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ROLES }).notNull().default("guest"),
  active: boolean("active").notNull().default(true),
  /** False for an account made automatically while booking, until the guest chooses a password. */
  passwordSet: boolean("password_set").notNull().default(true),
  createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
});

export const sessions = pgTable(
  "sessions",
  {
    id: text("id").primaryKey(), // sha-256 of the cookie token
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [index("sessions_user").on(t.userId)],
);

/** One-time tokens (password reset). Only the hash is stored. */
export const tokens = pgTable("tokens", {
  id: text("id").primaryKey(), // sha-256 of the token
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  purpose: text("purpose").notNull(),
  expiresAt: bigint("expires_at", { mode: "number" }).notNull(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: bigint("reset_at", { mode: "number" }).notNull(),
});

/** Operational record of a unit. Editorial content lives in src/content/units.ts. */
export const units = pgTable("units", {
  id: text("id").primaryKey(), // slug, matches the content catalogue
  name: text("name").notNull(),
  nightlyRateCents: integer("nightly_rate_cents"), // null = rate not set, cannot be booked
  minNights: integer("min_nights").notNull().default(1),
  maxGuests: integer("max_guests").notNull().default(2),
  bookable: boolean("bookable").notNull().default(false),
  housekeeping: text("housekeeping", { enum: HOUSEKEEPING_STATUSES }).notNull().default("clean"),
  housekeepingNote: text("housekeeping_note"),
  housekeepingAt: bigint("housekeeping_at", { mode: "number" }),
  housekeepingBy: text("housekeeping_by"),
});

export const bookings = pgTable(
  "bookings",
  {
    id: text("id").primaryKey(),
    ref: text("ref").notNull(),
    unitId: text("unit_id")
      .notNull()
      .references(() => units.id),
    userId: text("user_id").references(() => users.id),
    checkIn: text("check_in").notNull(),
    checkOut: text("check_out").notNull(),
    nights: integer("nights").notNull(),
    adults: integer("adults").notNull(),
    children: integer("children").notNull().default(0),
    nightlyRateCents: integer("nightly_rate_cents").notNull(),
    totalCents: integer("total_cents").notNull(),
    currency: text("currency").notNull().default("EUR"),
    status: text("status", { enum: BOOKING_STATUSES }).notNull().default("pending"),
    paymentChoice: text("payment_choice", { enum: PAYMENT_CHOICES }).notNull(),
    guestName: text("guest_name").notNull(),
    guestEmail: text("guest_email").notNull(),
    guestPhone: text("guest_phone"),
    guestNote: text("guest_note"),
    /** When the guest expects to arrive and what the stay is for, as chosen on the booking form (codes, see lib/stay-options.ts). */
    arrivalWindow: text("arrival_window"),
    occasion: text("occasion"),
    /** The language the guest booked in: emails about this booking are written in it. */
    locale: text("locale").notNull().default("en"),
    staffNote: text("staff_note"),
    source: text("source", { enum: ["web", "staff"] }).notNull().default("web"),
    holdExpiresAt: bigint("hold_expires_at", { mode: "number" }),
    stripeSessionId: text("stripe_session_id"),
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
    cancelledAt: bigint("cancelled_at", { mode: "number" }),
  },
  (t) => [
    uniqueIndex("bookings_ref").on(t.ref),
    index("bookings_unit_dates").on(t.unitId, t.checkIn, t.checkOut),
    index("bookings_user").on(t.userId),
  ],
);

/** Dates the owner closes for a unit (maintenance, owner use). */
export const blocks = pgTable(
  "blocks",
  {
    id: text("id").primaryKey(),
    unitId: text("unit_id")
      .notNull()
      .references(() => units.id),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(), // exclusive, like a check-out
    reason: text("reason"),
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [index("blocks_unit").on(t.unitId)],
);

export const payments = pgTable(
  "payments",
  {
    id: text("id").primaryKey(),
    bookingId: text("booking_id")
      .notNull()
      .references(() => bookings.id),
    amountCents: integer("amount_cents").notNull(), // negative for a refund
    method: text("method", { enum: PAYMENT_METHODS }).notNull(),
    status: text("status", { enum: ["succeeded", "pending", "failed"] }).notNull(),
    stripeSessionId: text("stripe_session_id"),
    stripePaymentIntentId: text("stripe_payment_intent_id"),
    stripeRefundId: text("stripe_refund_id"),
    methodDetail: text("method_detail"), // e.g. "card", "paypal", "klarna" as reported by Stripe
    note: text("note"),
    recordedBy: text("recorded_by"), // staff user id, null when recorded by the payment provider
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [
    index("payments_booking").on(t.bookingId),
    uniqueIndex("payments_stripe_session").on(t.stripeSessionId),
    uniqueIndex("payments_stripe_refund").on(t.stripeRefundId),
  ],
);

/** Service requests, complaints and website enquiries share one queue model. */
export const tickets = pgTable(
  "tickets",
  {
    id: text("id").primaryKey(),
    number: integer("number").notNull(),
    kind: text("kind", { enum: TICKET_KINDS }).notNull(),
    department: text("department", { enum: DEPARTMENTS }).notNull(),
    status: text("status", { enum: TICKET_STATUSES }).notNull().default("open"),
    urgent: boolean("urgent").notNull().default(false),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    bookingId: text("booking_id").references(() => bookings.id),
    unitId: text("unit_id").references(() => units.id),
    userId: text("user_id").references(() => users.id),
    contactName: text("contact_name").notNull(),
    contactEmail: text("contact_email"),
    /** The language the person wrote in: replies by email are written in it. */
    locale: text("locale").notNull().default("en"),
    assignedTo: text("assigned_to").references(() => users.id),
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
    updatedAt: bigint("updated_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [uniqueIndex("tickets_number").on(t.number), index("tickets_queue").on(t.kind, t.department, t.status)],
);

export const ticketMessages = pgTable(
  "ticket_messages",
  {
    id: text("id").primaryKey(),
    ticketId: text("ticket_id")
      .notNull()
      .references(() => tickets.id, { onDelete: "cascade" }),
    authorId: text("author_id"),
    authorName: text("author_name").notNull(),
    fromStaff: boolean("from_staff").notNull(),
    internal: boolean("internal").notNull().default(false), // staff-only note
    body: text("body").notNull(),
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [index("ticket_messages_ticket").on(t.ticketId)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(), // JSON
});

export const audit = pgTable(
  "audit",
  {
    id: text("id").primaryKey(),
    actorId: text("actor_id"),
    actorName: text("actor_name").notNull(),
    action: text("action").notNull(),
    entity: text("entity").notNull(),
    entityId: text("entity_id"),
    detail: text("detail"),
    createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
  },
  (t) => [index("audit_time").on(t.createdAt)],
);

export const outbox = pgTable("outbox", {
  id: text("id").primaryKey(),
  toEmail: text("to_email").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull(),
  status: text("status", { enum: ["sent", "failed", "not_configured"] }).notNull(),
  error: text("error"),
  createdAt: bigint("created_at", { mode: "number" }).notNull().default(now),
});

export type User = typeof users.$inferSelect;
export type Unit = typeof units.$inferSelect;
export type Booking = typeof bookings.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type Ticket = typeof tickets.$inferSelect;
export type TicketMessage = typeof ticketMessages.$inferSelect;
export type Block = typeof blocks.$inferSelect;
