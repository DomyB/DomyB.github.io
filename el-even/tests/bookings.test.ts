import { eq } from "drizzle-orm";
import type Stripe from "stripe";
import { beforeAll, describe, expect, it } from "vitest";
import { db } from "@/db";
import { blocks, bookings, payments, tickets, units } from "@/db/schema";
import { createBooking, getBookingByRef, hasConflict, recordManualPayment, setBookingStatus, unavailableUnitIds, type NewBooking } from "@/lib/bookings";
import { addDays, todayInRome } from "@/lib/dates";
import { newId } from "@/lib/password";
import { applyCheckoutSession, applyRefund, expireCheckoutSession } from "@/lib/payments";

const actor = { id: null, name: "Test" };
const base = addDays(todayInRome(), 30);
const day = (n: number) => addDays(base, n);

function request(over: Partial<NewBooking> = {}): NewBooking {
  return {
    unitId: "t-unit",
    userId: null,
    checkIn: day(0),
    checkOut: day(3),
    adults: 2,
    children: 0,
    guestName: "Test Guest",
    guestEmail: "guest@example.test",
    guestPhone: null,
    guestNote: null,
    locale: "en",
    paymentChoice: "online",
    source: "web",
    ...over,
  };
}

const session = (bookingId: string, id: string, over: Partial<Stripe.Checkout.Session> = {}) =>
  ({ id, status: "complete", payment_status: "paid", amount_total: 30000, payment_intent: `pi_${id}`, metadata: { bookingId }, client_reference_id: "x", ...over }) as unknown as Stripe.Checkout.Session;

beforeAll(async () => {
  await db.insert(units).values([
    { id: "t-unit", name: "Test Unit", nightlyRateCents: 10000, minNights: 1, maxGuests: 4, bookable: true },
    { id: "t-other", name: "Other Unit", nightlyRateCents: 20000, minNights: 1, maxGuests: 2, bookable: true },
    { id: "t-closed", name: "Closed Unit", nightlyRateCents: null, bookable: false },
  ]);
});

describe("availability", () => {
  it("stores a priced, held booking", async () => {
    const r = await createBooking(request());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.booking).toMatchObject({ status: "pending", nights: 3, totalCents: 30000 });
    expect(r.booking.holdExpiresAt).toBeGreaterThan(Date.now());
    expect(r.booking.ref).toMatch(/^EE-/);
  });

  it("refuses overlapping stays but allows back-to-back ones", async () => {
    expect((await createBooking(request({ checkIn: day(2), checkOut: day(5) }))).ok).toBe(false);
    expect((await createBooking(request({ checkIn: day(-2), checkOut: day(1) }))).ok).toBe(false);
    expect((await createBooking(request({ checkIn: day(1), checkOut: day(2) }))).ok).toBe(false);
    // Departure day of one stay is the arrival day of the next.
    expect((await createBooking(request({ checkIn: day(3), checkOut: day(5) }))).ok).toBe(true);
    expect((await createBooking(request({ checkIn: day(-2), checkOut: day(0) }))).ok).toBe(true);
    // Another apartment is unaffected.
    expect((await createBooking(request({ unitId: "t-other", adults: 2 }))).ok).toBe(true);
  });

  it("lets only one of many simultaneous requests for the same nights win", async () => {
    const attempts = await Promise.all(Array.from({ length: 8 }, () => createBooking(request({ checkIn: day(10), checkOut: day(12) }))));
    expect(attempts.filter((a) => a.ok)).toHaveLength(1);
  });

  it("releases dates when a hold lapses or a booking is cancelled", async () => {
    const r = await createBooking(request({ checkIn: day(20), checkOut: day(22) }));
    if (!r.ok) throw new Error("setup");
    expect(await hasConflict(db, "t-unit", day(20), day(22))).toBe(true);
    await db.update(bookings).set({ holdExpiresAt: Date.now() - 1000 }).where(eq(bookings.id, r.booking.id));
    expect(await hasConflict(db, "t-unit", day(20), day(22))).toBe(false);

    const second = await createBooking(request({ checkIn: day(20), checkOut: day(22), confirmNow: true, source: "staff" }));
    if (!second.ok) throw new Error("setup");
    expect(second.booking.status).toBe("confirmed");
    await setBookingStatus(second.booking.id, "cancelled", actor);
    expect(await hasConflict(db, "t-unit", day(20), day(22))).toBe(false);
  });

  it("respects closed dates and units that are not open for booking", async () => {
    await db.insert(blocks).values({ id: newId(), unitId: "t-unit", startDate: day(40), endDate: day(45) });
    expect((await createBooking(request({ checkIn: day(44), checkOut: day(46) }))).ok).toBe(false);
    expect((await createBooking(request({ checkIn: day(45), checkOut: day(46) }))).ok).toBe(true);
    expect((await unavailableUnitIds(day(41), day(42))).has("t-unit")).toBe(true);
    expect(await createBooking(request({ unitId: "t-closed" }))).toMatchObject({ ok: false });
    expect(await createBooking(request({ unitId: "missing" }))).toMatchObject({ ok: false });
    expect(await createBooking(request({ adults: 9, checkIn: day(60), checkOut: day(61) }))).toMatchObject({ ok: false });
  });
});

describe("status changes and manual payments", () => {
  it("follows the allowed lifecycle and marks the unit for cleaning at check-out", async () => {
    const r = await createBooking(request({ checkIn: day(70), checkOut: day(72), paymentChoice: "on_arrival" }));
    if (!r.ok) throw new Error("setup");
    expect((await setBookingStatus(r.booking.id, "checked_in", actor)).ok).toBe(false); // must be confirmed first
    expect((await setBookingStatus(r.booking.id, "confirmed", actor)).ok).toBe(true);
    expect((await setBookingStatus(r.booking.id, "checked_in", actor)).ok).toBe(true);
    expect((await setBookingStatus(r.booking.id, "cancelled", actor)).ok).toBe(false); // not once in house
    expect((await setBookingStatus(r.booking.id, "checked_out", actor)).ok).toBe(true);
    const [unit] = await db.select().from(units).where(eq(units.id, "t-unit"));
    expect(unit.housekeeping).toBe("dirty");
  });

  it("confirms a held booking when money is recorded, and guards over-payment and over-refund", async () => {
    const r = await createBooking(request({ checkIn: day(80), checkOut: day(82), paymentChoice: "bank_transfer" }));
    if (!r.ok) throw new Error("setup");
    expect(await recordManualPayment(r.booking.id, { amountCents: 99999, method: "bank_transfer", note: null }, actor)).toMatchObject({ ok: false });
    expect(await recordManualPayment(r.booking.id, { amountCents: 5000, method: "bank_transfer", note: null }, actor)).toEqual({ ok: true });
    let detail = await getBookingByRef(r.booking.ref);
    expect(detail).toMatchObject({ paidCents: 5000, balanceCents: 15000 });
    expect(detail?.booking.status).toBe("confirmed");
    expect(await recordManualPayment(r.booking.id, { amountCents: -6000, method: "cash", note: null }, actor)).toMatchObject({ ok: false });
    expect(await recordManualPayment(r.booking.id, { amountCents: -2000, method: "cash", note: null }, actor)).toEqual({ ok: true });
    detail = await getBookingByRef(r.booking.ref);
    expect(detail?.paidCents).toBe(3000);
  });

  it("will not reinstate an expired booking whose dates were taken", async () => {
    const first = await createBooking(request({ checkIn: day(90), checkOut: day(92) }));
    if (!first.ok) throw new Error("setup");
    await db.update(bookings).set({ holdExpiresAt: Date.now() - 1000 }).where(eq(bookings.id, first.booking.id));
    const second = await createBooking(request({ checkIn: day(90), checkOut: day(92), confirmNow: true }));
    expect(second.ok).toBe(true);
    expect(await setBookingStatus(first.booking.id, "confirmed", actor)).toMatchObject({ ok: false });
  });
});

describe("online payment events", () => {
  it("confirms the booking once, however many times the event arrives", async () => {
    const r = await createBooking(request({ checkIn: day(100), checkOut: day(103) }));
    if (!r.ok) throw new Error("setup");
    const s = session(r.booking.id, "cs_test_once");
    await Promise.all([applyCheckoutSession(s), applyCheckoutSession(s)]);
    await applyCheckoutSession(s);
    const detail = await getBookingByRef(r.booking.ref);
    expect(detail?.booking.status).toBe("confirmed");
    expect(detail?.booking.holdExpiresAt).toBeNull();
    expect(detail?.payments).toHaveLength(1);
    expect(detail).toMatchObject({ paidCents: 30000, balanceCents: 0 });
  });

  it("ignores sessions that are not complete", async () => {
    const r = await createBooking(request({ checkIn: day(110), checkOut: day(113) }));
    if (!r.ok) throw new Error("setup");
    await applyCheckoutSession(session(r.booking.id, "cs_test_open", { status: "open", payment_status: "unpaid" }));
    const detail = await getBookingByRef(r.booking.ref);
    expect(detail?.booking.status).toBe("pending");
    expect(detail?.payments).toHaveLength(0);
  });

  it("keeps the dates while a delayed payment clears, then confirms", async () => {
    const r = await createBooking(request({ checkIn: day(120), checkOut: day(123) }));
    if (!r.ok) throw new Error("setup");
    await applyCheckoutSession(session(r.booking.id, "cs_test_async", { payment_status: "unpaid" }));
    let detail = await getBookingByRef(r.booking.ref);
    expect(detail?.booking.status).toBe("pending");
    expect(detail?.booking.holdExpiresAt).toBeGreaterThan(Date.now() + 5 * 24 * 60 * 60 * 1000);
    expect(detail?.payments[0]).toMatchObject({ status: "pending" });
    expect(detail?.paidCents).toBe(0);
    await applyCheckoutSession(session(r.booking.id, "cs_test_async"));
    detail = await getBookingByRef(r.booking.ref);
    expect(detail?.booking.status).toBe("confirmed");
    expect(detail?.payments).toHaveLength(1);
    expect(detail?.paidCents).toBe(30000);
  });

  it("releases the dates when the guest abandons checkout, unless a newer checkout is open", async () => {
    const r = await createBooking(request({ checkIn: day(130), checkOut: day(133) }));
    if (!r.ok) throw new Error("setup");
    await db.update(bookings).set({ stripeSessionId: "cs_test_new" }).where(eq(bookings.id, r.booking.id));
    await expireCheckoutSession(session(r.booking.id, "cs_test_old"));
    expect((await getBookingByRef(r.booking.ref))?.booking.status).toBe("pending");
    await expireCheckoutSession(session(r.booking.id, "cs_test_new"));
    expect((await getBookingByRef(r.booking.ref))?.booking.status).toBe("expired");
  });

  it("raises an urgent case instead of double-booking when payment lands after the dates were resold", async () => {
    const late = await createBooking(request({ checkIn: day(140), checkOut: day(143) }));
    if (!late.ok) throw new Error("setup");
    await db.update(bookings).set({ holdExpiresAt: Date.now() - 1000 }).where(eq(bookings.id, late.booking.id));
    const winner = await createBooking(request({ checkIn: day(140), checkOut: day(143), confirmNow: true }));
    expect(winner.ok).toBe(true);
    await applyCheckoutSession(session(late.booking.id, "cs_test_late"));
    const detail = await getBookingByRef(late.booking.ref);
    expect(detail?.booking.status).not.toBe("confirmed");
    expect(detail?.paidCents).toBe(30000); // the money is recorded so it can be refunded
    const raised = await db.select().from(tickets).where(eq(tickets.bookingId, late.booking.id));
    expect(raised).toHaveLength(1);
    expect(raised[0]).toMatchObject({ kind: "complaint", urgent: true });
  });

  it("records a refund once", async () => {
    const r = await createBooking(request({ checkIn: day(150), checkOut: day(153) }));
    if (!r.ok) throw new Error("setup");
    await applyCheckoutSession(session(r.booking.id, "cs_test_refund"));
    const refund = { id: "re_test_1", amount: 10000, status: "succeeded", payment_intent: "pi_cs_test_refund" } as unknown as Stripe.Refund;
    await applyRefund(refund);
    await applyRefund(refund);
    const detail = await getBookingByRef(r.booking.ref);
    expect(detail?.paidCents).toBe(20000);
    expect(await db.select().from(payments).where(eq(payments.stripeRefundId, "re_test_1"))).toHaveLength(1);
  });
});
