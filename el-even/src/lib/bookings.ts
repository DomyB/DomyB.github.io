import { and, desc, eq, gt, inArray, isNull, lt, ne, or, sql } from "drizzle-orm";
import { db, type Tx } from "@/db";
import { blocks, bookings, payments, units, type Booking, type BookingStatus, type Payment, type PaymentChoice, type PaymentMethod } from "@/db/schema";
import { logActivity, SYSTEM, type Actor } from "./audit";
import { formatDate, formatMoney, todayInRome } from "./dates";
import { appUrl, notifyStaff, sendEmail } from "./email";
import { newBookingRef, newId } from "./password";
import { quoteStay, type StayInput } from "./pricing";

/* How long an unpaid booking keeps its dates out of sale. */
export const HOLD_MS: Record<PaymentChoice, number> = {
  online: 35 * 60 * 1000, // a little longer than the 31-minute checkout session
  bank_transfer: 72 * 60 * 60 * 1000,
  on_arrival: 48 * 60 * 60 * 1000,
  arrange: 48 * 60 * 60 * 1000,
};
/** Extended hold while a bank debit or similar delayed method clears. */
export const ASYNC_PAYMENT_HOLD_MS = 10 * 24 * 60 * 60 * 1000;

type Executor = typeof db | Tx;

/** A booking keeps its dates if it is confirmed or in house, or pending with a live hold. */
function occupies(nowMs: number) {
  return or(
    inArray(bookings.status, ["confirmed", "checked_in"]),
    and(eq(bookings.status, "pending"), or(isNull(bookings.holdExpiresAt), gt(bookings.holdExpiresAt, nowMs))),
  );
}

export async function hasConflict(ex: Executor, unitId: string, checkIn: string, checkOut: string, excludeBookingId?: string) {
  const [booked] = await ex
    .select({ id: bookings.id })
    .from(bookings)
    .where(
      and(
        eq(bookings.unitId, unitId),
        lt(bookings.checkIn, checkOut),
        gt(bookings.checkOut, checkIn),
        occupies(Date.now()),
        excludeBookingId ? ne(bookings.id, excludeBookingId) : undefined,
      ),
    )
    .limit(1);
  if (booked) return true;
  const [blocked] = await ex
    .select({ id: blocks.id })
    .from(blocks)
    .where(and(eq(blocks.unitId, unitId), lt(blocks.startDate, checkOut), gt(blocks.endDate, checkIn)))
    .limit(1);
  return Boolean(blocked);
}

/** Marks lapsed holds as expired so lists read correctly. Availability never depends on this having run. */
export async function expireStaleHolds(): Promise<void> {
  await db
    .update(bookings)
    .set({ status: "expired" })
    .where(and(eq(bookings.status, "pending"), lt(bookings.holdExpiresAt, Date.now())));
}

export type NewBooking = StayInput & {
  unitId: string;
  userId: string | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  guestNote: string | null;
  paymentChoice: PaymentChoice;
  source: "web" | "staff";
  /** Staff bookings are confirmed immediately; web bookings wait for payment or confirmation. */
  confirmNow?: boolean;
};

export type CreateBookingResult = { ok: true; booking: Booking } | { ok: false; message: string };

/** Validates, prices and stores a booking. The availability check and the insert
    run inside one write transaction, so two guests cannot take the same nights. */
export async function createBooking(input: NewBooking): Promise<CreateBookingResult> {
  const result = await db.transaction(
    async (tx): Promise<CreateBookingResult> => {
      const [unit] = await tx.select().from(units).where(eq(units.id, input.unitId)).limit(1);
      if (!unit) return { ok: false, message: "That apartment could not be found." };

      const quote = quoteStay(unit, input, todayInRome());
      if (!quote.ok) return { ok: false, message: quote.message };

      if (await hasConflict(tx, unit.id, input.checkIn, input.checkOut)) {
        return { ok: false, message: "Those dates have just been taken. Please choose different dates." };
      }

      const confirmed = Boolean(input.confirmNow);
      const id = newId();
      for (let attempt = 0; ; attempt++) {
        try {
          const [booking] = await tx
            .insert(bookings)
            .values({
              id,
              ref: newBookingRef(),
              unitId: unit.id,
              userId: input.userId,
              checkIn: input.checkIn,
              checkOut: input.checkOut,
              nights: quote.nights,
              adults: input.adults,
              children: input.children,
              nightlyRateCents: quote.nightlyRateCents,
              totalCents: quote.totalCents,
              status: confirmed ? "confirmed" : "pending",
              paymentChoice: input.paymentChoice,
              guestName: input.guestName,
              guestEmail: input.guestEmail,
              guestPhone: input.guestPhone,
              guestNote: input.guestNote,
              source: input.source,
              holdExpiresAt: confirmed ? null : Date.now() + HOLD_MS[input.paymentChoice],
            })
            .returning();
          return { ok: true, booking };
        } catch (e) {
          // A reference collision is astronomically unlikely; retry a few times, then give up.
          if (attempt >= 4 || !String(e).includes("UNIQUE")) throw e;
        }
      }
    },
    { behavior: "immediate" },
  );

  if (result.ok) {
    const b = result.booking;
    await sendBookingEmail(b, b.status === "confirmed" ? "confirmed" : "received");
    await notifyStaff(
      `New booking ${b.ref}`,
      `${b.guestName} · ${b.unitId} · ${formatDate(b.checkIn)} to ${formatDate(b.checkOut)} · ${formatMoney(b.totalCents)} · ${b.paymentChoice}\n${appUrl()}/staff/reservations/${b.ref}`,
    );
  }
  return result;
}

export async function paidCents(ex: Executor, bookingId: string): Promise<number> {
  const [row] = await ex
    .select({ total: sql<number>`coalesce(sum(${payments.amountCents}), 0)` })
    .from(payments)
    .where(and(eq(payments.bookingId, bookingId), eq(payments.status, "succeeded")));
  return Number(row?.total ?? 0);
}

export type BookingDetail = { booking: Booking; unitName: string; payments: Payment[]; paidCents: number; balanceCents: number };

export async function getBookingByRef(ref: string): Promise<BookingDetail | null> {
  const [row] = await db
    .select({ booking: bookings, unitName: units.name })
    .from(bookings)
    .innerJoin(units, eq(units.id, bookings.unitId))
    .where(eq(bookings.ref, ref.toUpperCase()))
    .limit(1);
  if (!row) return null;
  const list = await db.select().from(payments).where(eq(payments.bookingId, row.booking.id)).orderBy(desc(payments.createdAt));
  const paid = list.filter((p) => p.status === "succeeded").reduce((sum, p) => sum + p.amountCents, 0);
  return { ...row, payments: list, paidCents: paid, balanceCents: row.booking.totalCents - paid };
}

const TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  pending: ["confirmed", "cancelled"],
  expired: ["confirmed"],
  confirmed: ["checked_in", "cancelled"],
  checked_in: ["checked_out"],
  checked_out: [],
  cancelled: [],
};

export function allowedTransitions(status: BookingStatus): BookingStatus[] {
  return TRANSITIONS[status];
}

export type StatusResult = { ok: true; booking: Booking } | { ok: false; message: string };

export async function setBookingStatus(bookingId: string, next: BookingStatus, actor: Actor): Promise<StatusResult> {
  const result = await db.transaction(
    async (tx): Promise<StatusResult & { previous?: BookingStatus }> => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
      if (!booking) return { ok: false, message: "Booking not found." };
      // Read the live status: a hold may have lapsed since the page was rendered.
      const current: BookingStatus =
        booking.status === "pending" && booking.holdExpiresAt != null && booking.holdExpiresAt < Date.now() ? "expired" : booking.status;
      if (!TRANSITIONS[current].includes(next)) {
        return { ok: false, message: `A booking that is ${current.replace("_", " ")} cannot be moved to ${next.replace("_", " ")}.` };
      }
      if (current === "expired" && (await hasConflict(tx, booking.unitId, booking.checkIn, booking.checkOut, booking.id))) {
        return { ok: false, message: "The hold lapsed and those dates have since been taken by another booking." };
      }
      const [updated] = await tx
        .update(bookings)
        .set({
          status: next,
          holdExpiresAt: next === "pending" ? booking.holdExpiresAt : null,
          cancelledAt: next === "cancelled" ? Date.now() : booking.cancelledAt,
        })
        .where(eq(bookings.id, bookingId))
        .returning();
      if (next === "checked_out") {
        await tx
          .update(units)
          .set({ housekeeping: "dirty", housekeepingAt: Date.now(), housekeepingBy: "Check-out", housekeepingNote: null })
          .where(eq(units.id, booking.unitId));
      }
      return { ok: true, booking: updated, previous: current };
    },
    { behavior: "immediate" },
  );
  if (result.ok) {
    await logActivity(actor, `booking.${next}`, "booking", result.booking.ref, `from ${result.previous}`);
    if (next === "confirmed") await sendBookingEmail(result.booking, "confirmed");
    if (next === "cancelled") await sendBookingEmail(result.booking, "cancelled");
  }
  return result;
}

/** A payment taken outside the online checkout: bank transfer received, cash, card terminal. */
export async function recordManualPayment(
  bookingId: string,
  input: { amountCents: number; method: Exclude<PaymentMethod, "stripe">; note: string | null },
  actor: Actor,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!Number.isInteger(input.amountCents) || input.amountCents === 0) return { ok: false, message: "Enter an amount." };
  const outcome = await db.transaction(
    async (tx) => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
      if (!booking) return { ok: false as const, message: "Booking not found." };
      const already = await paidCents(tx, bookingId);
      if (input.amountCents > 0 && already + input.amountCents > booking.totalCents) {
        return { ok: false as const, message: `That is more than the ${formatMoney(booking.totalCents - already)} still due.` };
      }
      if (input.amountCents < 0 && already + input.amountCents < 0) {
        return { ok: false as const, message: "A refund cannot be larger than what has been paid." };
      }
      await tx.insert(payments).values({
        id: newId(),
        bookingId,
        amountCents: input.amountCents,
        method: input.method,
        status: "succeeded",
        note: input.note,
        recordedBy: actor.id,
      });
      return { ok: true as const, booking, paidInFull: already + input.amountCents >= booking.totalCents };
    },
    { behavior: "immediate" },
  );
  if (!outcome.ok) return outcome;
  await logActivity(actor, input.amountCents < 0 ? "payment.refund_recorded" : "payment.recorded", "booking", outcome.booking.ref, `${formatMoney(input.amountCents)} ${input.method}`);
  // Money received settles a held booking.
  if (input.amountCents > 0 && (outcome.booking.status === "pending" || outcome.booking.status === "expired")) {
    const confirmed = await setBookingStatus(bookingId, "confirmed", actor);
    if (!confirmed.ok) return { ok: false, message: `Payment recorded, but the booking could not be confirmed: ${confirmed.message}` };
  }
  return { ok: true };
}

/** Units with no booking or closed dates overlapping the stay. */
export async function unavailableUnitIds(checkIn: string, checkOut: string): Promise<Set<string>> {
  const booked = await db
    .select({ unitId: bookings.unitId })
    .from(bookings)
    .where(and(lt(bookings.checkIn, checkOut), gt(bookings.checkOut, checkIn), occupies(Date.now())));
  const blocked = await db
    .select({ unitId: blocks.unitId })
    .from(blocks)
    .where(and(lt(blocks.startDate, checkOut), gt(blocks.endDate, checkIn)));
  return new Set([...booked, ...blocked].map((r) => r.unitId));
}

export async function sendBookingEmail(b: Booking, kind: "received" | "confirmed" | "cancelled"): Promise<void> {
  const link = `${appUrl()}/account/bookings/${b.ref}`;
  const stay = `${formatDate(b.checkIn)} to ${formatDate(b.checkOut)} (${b.nights} ${b.nights === 1 ? "night" : "nights"})`;
  const lines: Record<typeof kind, { subject: string; lead: string }> = {
    received: {
      subject: `We have your booking request ${b.ref}`,
      lead: "Thank you. Your dates are being held. The booking is confirmed once payment is received or the team confirms it.",
    },
    confirmed: { subject: `Your stay is confirmed: ${b.ref}`, lead: "Your booking is confirmed. We look forward to welcoming you to Rome." },
    cancelled: { subject: `Booking ${b.ref} has been cancelled`, lead: "This booking has been cancelled. If this is unexpected, reply to this email." },
  };
  await sendEmail({
    to: b.guestEmail,
    subject: lines[kind].subject,
    text: `Dear ${b.guestName},\n\n${lines[kind].lead}\n\nReference: ${b.ref}\nStay: ${stay}\nGuests: ${b.adults + b.children}\nTotal: ${formatMoney(b.totalCents)}\n\nView or manage your booking: ${link}\n\nEl-Even`,
  });
}

export { SYSTEM };
