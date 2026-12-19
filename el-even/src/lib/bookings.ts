import { and, desc, eq, gt, inArray, isNull, lt, ne, or, sql } from "drizzle-orm";
import { db, type Tx, writeTransaction } from "@/db";
import { blocks, bookings, payments, units, type Booking, type BookingStatus, type Payment, type PaymentChoice, type PaymentMethod } from "@/db/schema";
import { logActivity, SYSTEM, type Actor } from "./audit";
import { HOUSE_LOCALE, isLocale, type Locale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { i18nFor } from "@/i18n";
import { todayInRome } from "./dates";
import { appError, type AppError } from "./errors";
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
  /** Codes from lib/stay-options.ts, or null when the guest did not say. */
  arrivalWindow?: string | null;
  occasion?: string | null;
  /** The language to write to the guest in. */
  locale: Locale;
  paymentChoice: PaymentChoice;
  source: "web" | "staff";
  /** Staff bookings are confirmed immediately; web bookings wait for payment or confirmation. */
  confirmNow?: boolean;
};

export type CreateBookingResult = { ok: true; booking: Booking } | { ok: false; error: AppError };

/** Validates, prices and stores a booking. The availability check and the insert
    run inside one write transaction, so two guests cannot take the same nights. */
export async function createBooking(input: NewBooking): Promise<CreateBookingResult> {
  const result = await writeTransaction(
    async (tx): Promise<CreateBookingResult> => {
      const [unit] = await tx.select().from(units).where(eq(units.id, input.unitId)).limit(1);
      if (!unit) return { ok: false, error: appError("unit_not_found") };

      const quote = quoteStay(unit, input, todayInRome());
      if (!quote.ok) return { ok: false, error: quote.error };

      if (await hasConflict(tx, unit.id, input.checkIn, input.checkOut)) {
        return { ok: false, error: appError("dates_taken") };
      }

      const confirmed = Boolean(input.confirmNow);
      // References are random; on the rare collision, draw again.
      let ref = newBookingRef();
      for (let attempt = 0; attempt < 5; attempt++) {
        const [taken] = await tx.select({ id: bookings.id }).from(bookings).where(eq(bookings.ref, ref)).limit(1);
        if (!taken) break;
        ref = newBookingRef();
      }
      const [booking] = await tx
        .insert(bookings)
        .values({
          id: newId(),
          ref,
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
          arrivalWindow: input.arrivalWindow ?? null,
          occasion: input.occasion ?? null,
          locale: input.locale,
          source: input.source,
          holdExpiresAt: confirmed ? null : Date.now() + HOLD_MS[input.paymentChoice],
        })
        .returning();
      return { ok: true, booking };
    },
  );

  if (result.ok) {
    const b = result.booking;
    await sendBookingEmail(b, b.status === "confirmed" ? "confirmed" : "received");
    // Alerts to the team are written in the language the house works in.
    const { m, f } = i18nFor(HOUSE_LOCALE);
    await notifyStaff(
      fmt(m.emails.team.newBooking, { ref: b.ref }),
      `${b.guestName} · ${b.unitId} · ${fmt(m.emails.booking.stayValue, { from: f.date(b.checkIn), to: f.date(b.checkOut), nights: f.plural(b.nights, m.common.count.nights) })} · ${f.money(b.totalCents)} · ${m.common.payment.choice[b.paymentChoice]}\n${appUrl()}/staff/reservations/${b.ref}`,
    );
  }
  return result;
}

export async function paidCents(ex: Executor, bookingId: string): Promise<number> {
  const [row] = await ex
    .select({ total: sql<number>`coalesce(sum(${payments.amountCents}), 0)::int` })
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

export type StatusResult = { ok: true; booking: Booking } | { ok: false; error: AppError };

export async function setBookingStatus(bookingId: string, next: BookingStatus, actor: Actor): Promise<StatusResult> {
  const result = await writeTransaction(
    async (tx): Promise<StatusResult & { previous?: BookingStatus }> => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
      if (!booking) return { ok: false, error: appError("booking_not_found") };
      // Read the live status: a hold may have lapsed since the page was rendered.
      const current: BookingStatus =
        booking.status === "pending" && booking.holdExpiresAt != null && booking.holdExpiresAt < Date.now() ? "expired" : booking.status;
      if (!TRANSITIONS[current].includes(next)) {
        return { ok: false, error: appError("step_not_allowed") };
      }
      if (current === "expired" && (await hasConflict(tx, booking.unitId, booking.checkIn, booking.checkOut, booking.id))) {
        return { ok: false, error: appError("hold_lapsed_taken") };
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
): Promise<{ ok: true } | { ok: false; error: AppError }> {
  if (!Number.isInteger(input.amountCents) || input.amountCents === 0) return { ok: false, error: appError("amount_missing") };
  const outcome = await writeTransaction(
    async (tx) => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
      if (!booking) return { ok: false as const, error: appError("booking_not_found") };
      const already = await paidCents(tx, bookingId);
      if (input.amountCents > 0 && already + input.amountCents > booking.totalCents) {
        return { ok: false as const, error: appError("amount_over_due", { amount: booking.totalCents - already }) };
      }
      if (input.amountCents < 0 && already + input.amountCents < 0) {
        return { ok: false as const, error: appError("refund_too_large") };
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
  );
  if (!outcome.ok) return outcome;
  await logActivity(actor, input.amountCents < 0 ? "payment.refund_recorded" : "payment.recorded", "booking", outcome.booking.ref, `${(input.amountCents / 100).toFixed(2)} EUR ${input.method}`);
  // Money received settles a held booking.
  if (input.amountCents > 0 && (outcome.booking.status === "pending" || outcome.booking.status === "expired")) {
    const confirmed = await setBookingStatus(bookingId, "confirmed", actor);
    if (!confirmed.ok) return { ok: false, error: appError("paid_not_confirmed", undefined, confirmed.error) };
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

/** Writes to the guest in the language they booked in. */
export async function sendBookingEmail(b: Booking, kind: "received" | "confirmed" | "cancelled"): Promise<void> {
  const { m, f } = i18nFor(isLocale(b.locale) ? b.locale : "en");
  const e = m.emails;
  const stay = fmt(e.booking.stayValue, { from: f.date(b.checkIn), to: f.date(b.checkOut), nights: f.plural(b.nights, m.common.count.nights) });
  await sendEmail({
    to: b.guestEmail,
    subject: fmt(e.booking[kind].subject, { ref: b.ref }),
    text: [
      fmt(e.greeting, { name: b.guestName }),
      "",
      e.booking[kind].lead,
      "",
      `${e.booking.reference}: ${b.ref}`,
      `${e.booking.stay}: ${stay}`,
      `${e.booking.guests}: ${b.adults + b.children}`,
      `${e.booking.total}: ${f.money(b.totalCents)}`,
      "",
      `${e.booking.manage} ${appUrl()}/account/bookings/${b.ref}`,
      "",
      e.signature,
    ].join("\n"),
  });
}

export { SYSTEM };
