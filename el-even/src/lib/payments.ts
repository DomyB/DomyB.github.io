import { and, eq } from "drizzle-orm";
import Stripe from "stripe";
import { db } from "@/db";
import { bookings, payments, units, type Booking } from "@/db/schema";
import { logActivity, SYSTEM, type Actor } from "./audit";
import { ASYNC_PAYMENT_HOLD_MS, hasConflict, paidCents, sendBookingEmail } from "./bookings";
import { formatDate, formatMoney } from "./dates";
import { appUrl, notifyStaff } from "./email";
import { newId } from "./password";
import { createTicket } from "./tickets";

/* Online payments run on Stripe Checkout, Stripe's hosted payment page. No
   card data touches this application. The page offers every method switched
   on in the Stripe dashboard (cards, Apple Pay, Google Pay, PayPal, Klarna,
   SEPA debit, iDEAL, Bancontact, ...) and picks the relevant ones per guest. */

let client: Stripe | null = null;

export function stripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured (STRIPE_SECRET_KEY is missing).");
  client ??= new Stripe(key, { maxNetworkRetries: 2, timeout: 20_000 });
  return client;
}

/** Creates the hosted checkout for the amount still due and returns its URL. */
export async function createCheckout(booking: Booking, unitName: string): Promise<{ ok: true; url: string } | { ok: false; message: string }> {
  const due = booking.totalCents - (await paidCents(db, booking.id));
  if (due <= 0) return { ok: false, message: "This booking is already paid." };
  if (booking.status === "cancelled" || booking.status === "checked_out") return { ok: false, message: "This booking can no longer be paid online." };
  if (booking.status === "expired" || (booking.status === "pending" && booking.holdExpiresAt != null && booking.holdExpiresAt < Date.now())) {
    return { ok: false, message: "The hold on these dates has lapsed. Please make a new booking." };
  }

  const base = appUrl();
  const session = await stripe().checkout.sessions.create({
    mode: "payment",
    client_reference_id: booking.ref,
    customer_email: booking.guestEmail,
    // Checkout sessions must live at least 30 minutes; the booking hold is a little longer.
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: booking.currency.toLowerCase(),
          unit_amount: due,
          product_data: {
            name: `${unitName}, ${booking.nights} ${booking.nights === 1 ? "night" : "nights"}`,
            description: `${formatDate(booking.checkIn)} to ${formatDate(booking.checkOut)} · booking ${booking.ref}`,
          },
        },
      },
    ],
    metadata: { bookingId: booking.id, bookingRef: booking.ref },
    payment_intent_data: { metadata: { bookingId: booking.id, bookingRef: booking.ref }, description: `El-Even booking ${booking.ref}` },
    success_url: `${base}/account/bookings/${booking.ref}?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/account/bookings/${booking.ref}?checkout=cancelled`,
  });
  if (!session.url) return { ok: false, message: "The payment page could not be opened. Please try again." };

  await db.update(bookings).set({ stripeSessionId: session.id }).where(eq(bookings.id, booking.id));
  return { ok: true, url: session.url };
}

function intentId(session: Stripe.Checkout.Session): string | null {
  const pi = session.payment_intent;
  return typeof pi === "string" ? pi : (pi?.id ?? null);
}

/** Applies a completed checkout session to its booking. Safe to call any number
    of times for the same session (webhook retries, the guest's return page). */
export async function applyCheckoutSession(session: Stripe.Checkout.Session): Promise<void> {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId || session.status !== "complete") return;
  const paid = session.payment_status === "paid" || session.payment_status === "no_payment_required";
  const amount = session.amount_total ?? 0;

  const outcome = await db.transaction(
    async (tx) => {
      const [booking] = await tx.select().from(bookings).where(eq(bookings.id, bookingId)).limit(1);
      if (!booking) return null;

      const [existing] = await tx.select().from(payments).where(eq(payments.stripeSessionId, session.id)).limit(1);
      if (existing?.status === "succeeded") return null; // already applied
      if (existing && !paid) return null; // still processing, nothing new

      if (existing) {
        await tx.update(payments).set({ status: "succeeded", stripePaymentIntentId: intentId(session) }).where(eq(payments.id, existing.id));
      } else {
        await tx.insert(payments).values({
          id: newId(),
          bookingId,
          amountCents: amount,
          method: "stripe",
          status: paid ? "succeeded" : "pending",
          stripeSessionId: session.id,
          stripePaymentIntentId: intentId(session),
          methodDetail: session.payment_method_types?.length === 1 ? session.payment_method_types[0] : null,
        });
      }

      if (!paid) {
        // A delayed method (for example a bank debit) is clearing: keep the dates held meanwhile.
        if (booking.status === "pending") {
          await tx.update(bookings).set({ holdExpiresAt: Date.now() + ASYNC_PAYMENT_HOLD_MS }).where(eq(bookings.id, bookingId));
        }
        return { booking, result: "processing" as const };
      }

      const lapsed = booking.status === "expired" || (booking.status === "pending" && booking.holdExpiresAt != null && booking.holdExpiresAt < Date.now());
      if (booking.status === "pending" || booking.status === "expired") {
        if (lapsed && (await hasConflict(tx, booking.unitId, booking.checkIn, booking.checkOut, booking.id))) {
          return { booking, result: "paid_but_taken" as const };
        }
        const [confirmed] = await tx.update(bookings).set({ status: "confirmed", holdExpiresAt: null }).where(eq(bookings.id, bookingId)).returning();
        return { booking: confirmed, result: "confirmed" as const };
      }
      if (booking.status === "cancelled") return { booking, result: "paid_but_cancelled" as const };
      return { booking, result: "balance_paid" as const };
    },
    { behavior: "immediate" },
  );

  if (!outcome) return;
  const { booking, result } = outcome;
  await logActivity(SYSTEM, `payment.stripe.${result}`, "booking", booking.ref, formatMoney(amount));
  if (result === "confirmed") {
    await sendBookingEmail(booking, "confirmed");
    await notifyStaff(`Paid and confirmed: ${booking.ref}`, `${booking.guestName} paid ${formatMoney(amount)} online.\n${appUrl()}/staff/reservations/${booking.ref}`);
  }
  if (result === "paid_but_taken" || result === "paid_but_cancelled") {
    // Money arrived for a stay that can no longer be honoured as booked: a person must decide.
    const [unit] = await db.select({ name: units.name }).from(units).where(eq(units.id, booking.unitId)).limit(1);
    await createTicket({
      kind: "complaint",
      department: "front_desk",
      urgent: true,
      subject: `Payment received for ${booking.ref}, which is ${result === "paid_but_taken" ? "no longer available" : "cancelled"}`,
      body: `${booking.guestName} paid ${formatMoney(amount)} online for ${unit?.name ?? booking.unitId}, ${formatDate(booking.checkIn)} to ${formatDate(booking.checkOut)}, but the booking ${result === "paid_but_taken" ? "hold had lapsed and the dates were taken by another booking" : "had been cancelled"}. Contact the guest and either move the stay or refund the payment.`,
      bookingId: booking.id,
      unitId: booking.unitId,
      userId: null,
      contactName: "System",
      contactEmail: booking.guestEmail,
    });
    await notifyStaff(`Action needed: payment for unavailable booking ${booking.ref}`, `${appUrl()}/staff/reservations/${booking.ref}`);
  }
}

/** A delayed payment method failed after checkout completed. */
export async function failCheckoutSession(session: Stripe.Checkout.Session): Promise<void> {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId) return;
  await db.update(payments).set({ status: "failed" }).where(and(eq(payments.stripeSessionId, session.id), eq(payments.status, "pending")));
  // Give the guest an hour to pay another way before the dates are released.
  await db
    .update(bookings)
    .set({ holdExpiresAt: Date.now() + 60 * 60 * 1000 })
    .where(and(eq(bookings.id, bookingId), eq(bookings.status, "pending")));
  await logActivity(SYSTEM, "payment.stripe.failed", "booking", session.client_reference_id);
}

/** The guest left the payment page and the session timed out: release the dates. */
export async function expireCheckoutSession(session: Stripe.Checkout.Session): Promise<void> {
  const bookingId = session.metadata?.bookingId;
  if (!bookingId) return;
  await db
    .update(bookings)
    .set({ status: "expired" })
    .where(
      and(
        eq(bookings.id, bookingId),
        eq(bookings.status, "pending"),
        eq(bookings.paymentChoice, "online"),
        eq(bookings.stripeSessionId, session.id), // not if the guest has since opened a newer checkout
      ),
    );
}

/** Records a refund, wherever it was issued (this back office or the Stripe dashboard). Idempotent. */
export async function applyRefund(refund: Stripe.Refund, actor: Actor = SYSTEM): Promise<void> {
  if (refund.status === "failed" || refund.status === "canceled") return;
  const pi = typeof refund.payment_intent === "string" ? refund.payment_intent : refund.payment_intent?.id;
  if (!pi) return;
  const [original] = await db.select().from(payments).where(and(eq(payments.stripePaymentIntentId, pi), eq(payments.method, "stripe"))).limit(1);
  if (!original) return;
  const inserted = await db
    .insert(payments)
    .values({
      id: newId(),
      bookingId: original.bookingId,
      amountCents: -refund.amount,
      method: "stripe",
      status: "succeeded",
      stripePaymentIntentId: pi,
      stripeRefundId: refund.id,
      note: "Refund",
      recordedBy: actor.id,
    })
    .onConflictDoNothing({ target: payments.stripeRefundId })
    .returning();
  if (inserted.length) await logActivity(actor, "payment.stripe.refunded", "payment", original.id, formatMoney(refund.amount));
}

/** Sends money back through Stripe to the method the guest paid with. */
export async function refundStripePayment(paymentId: string, amountCents: number, actor: Actor): Promise<{ ok: true } | { ok: false; message: string }> {
  const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId)).limit(1);
  if (!payment || payment.method !== "stripe" || payment.status !== "succeeded" || payment.amountCents <= 0 || !payment.stripePaymentIntentId) {
    return { ok: false, message: "That payment cannot be refunded online." };
  }
  if (!Number.isInteger(amountCents) || amountCents <= 0 || amountCents > payment.amountCents) {
    return { ok: false, message: `Enter an amount up to ${formatMoney(payment.amountCents)}.` };
  }
  try {
    const refund = await stripe().refunds.create({ payment_intent: payment.stripePaymentIntentId, amount: amountCents });
    await applyRefund(refund, actor);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "The refund was refused by the payment provider." };
  }
}
