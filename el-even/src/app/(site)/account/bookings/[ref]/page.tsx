import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelBooking, createComplaint, createRequest, payBooking } from "@/actions/guest";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ChoosePassword } from "@/components/choose-password";
import { BookingBadge, liveStatus, PAYMENT_CHOICE_LABELS, PAYMENT_METHOD_LABELS, TicketBadge } from "@/components/badges";
import { db } from "@/db";
import { tickets, users } from "@/db/schema";
import { publicHouse } from "@/content/house";
import { property } from "@/content/property";
import { findUnit, placeholdersVisible } from "@/content/units";
import { Photo } from "@/components/photo";
import { requireGuest } from "@/lib/auth";
import { getBookingByRef } from "@/lib/bookings";
import { formatDate, formatDateTime, formatMoney } from "@/lib/dates";
import { applyCheckoutSession, stripe } from "@/lib/payments";
import { getSettings, stripeConfigured } from "@/lib/settings";
import { KIND_LABELS, SERVICE_CATEGORIES } from "@/lib/tickets";

export const metadata: Metadata = { title: "Your booking", robots: { index: false } };

const GUEST_TICKET_LABELS = { open: "Received", in_progress: "In progress", done: "Done", closed: "Closed" } as const;

type Props = { params: Promise<{ ref: string }>; searchParams: Promise<{ checkout?: string; session_id?: string; new?: string }> };

export default async function BookingPage({ params, searchParams }: Props) {
  const { ref } = await params;
  const sp = await searchParams;
  const user = await requireGuest(`/account/bookings/${ref}`);

  // Returning from the payment page: ask Stripe directly what happened to this
  // session rather than trusting the address bar. The webhook does the same.
  if (sp.session_id && stripeConfigured() && /^cs_[A-Za-z0-9_]+$/.test(sp.session_id)) {
    try {
      const session = await stripe().checkout.sessions.retrieve(sp.session_id);
      if (session.metadata?.bookingRef === ref.toUpperCase()) await applyCheckoutSession(session);
    } catch (e) {
      console.error("Could not verify the checkout session", e);
    }
  }

  const detail = await getBookingByRef(ref);
  if (!detail || detail.booking.userId !== user.id) notFound();
  const { booking: b, unitName, payments, paidCents, balanceCents } = detail;
  const status = liveStatus(b);
  const settings = await getSettings();
  const bank = settings.payments.bankTransfer;
  const processing = payments.some((p) => p.status === "pending");
  const canPayOnline = stripeConfigured() && balanceCents > 0 && (status === "pending" || status === "confirmed" || status === "checked_in") && !processing;
  const canRequest = status === "confirmed" || status === "checked_in";
  const canCancel = status === "pending" || status === "confirmed";
  const hasMoney = payments.some((p) => p.status !== "failed");
  const related = await db.select().from(tickets).where(eq(tickets.bookingId, b.id)).orderBy(desc(tickets.updatedAt));
  const mine = related.filter((t) => t.userId === user.id);
  const [account] = await db.select({ passwordSet: users.passwordSet }).from(users).where(eq(users.id, user.id)).limit(1);

  const cover = (() => {
    const content = findUnit(b.unitId);
    return content && (content.verified || placeholdersVisible()) ? content.images[content.cover] : null;
  })();
  const house = publicHouse();
  const day = (d: string) => d.replaceAll("-", "");
  // An all-day calendar entry from the arrival date to the departure date.
  const calendarFile = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//El-Even//Stay//EN",
    "BEGIN:VEVENT",
    `UID:${b.ref}@el-even`,
    `DTSTAMP:${day(b.checkIn)}T000000Z`,
    `DTSTART;VALUE=DATE:${day(b.checkIn)}`,
    `DTEND;VALUE=DATE:${day(b.checkOut)}`,
    `SUMMARY:${property.name}: ${unitName}`,
    `DESCRIPTION:Reservation ${b.ref}`,
    ...(house ? [`LOCATION:${house.address.street}\\, ${house.address.postcode} ${house.address.city}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const banner =
    status === "confirmed" && sp.checkout === "success"
      ? { tone: "ok", text: "Payment received. Your stay is confirmed and a confirmation email is on its way." }
      : processing
        ? { tone: "warn", text: "Your payment is being processed by your bank. We keep your dates held and confirm as soon as it clears." }
        : sp.checkout === "cancelled"
          ? { tone: "warn", text: "The payment was not completed. Your dates are still held for a short while; you can pay below." }
          : sp.checkout === "unavailable"
            ? { tone: "warn", text: "The payment page could not be opened. Your dates are held; please try the Pay button below." }
            : sp.new && status === "pending"
              ? { tone: "ok", text: "Thank you. Your request has been received and your dates are held while the team confirms." }
              : null;

  return (
    <div className="shell py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/account" className="hover:underline">My stay</Link> / <span aria-current="page">{b.ref}</span>
      </nav>
      {/* The reservation, set like a card to keep. */}
      <div className="mt-6 grid overflow-hidden border border-stone bg-white/70 shadow-[0_40px_80px_-55px_rgb(0_0_0/0.45)] md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {cover ? (
          <div className="relative min-h-[13rem] overflow-hidden md:min-h-[20rem]">
            <Photo image={cover} sizes="(min-width: 768px) 36vw, 92vw" preload className="absolute inset-0 h-full w-full object-cover" />
          </div>
        ) : null}
        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow text-brass">Reservation {b.ref}</p>
            <BookingBadge status={status} />
          </div>
          <h1 className="display mt-5 text-5xl sm:text-7xl">{unitName}</h1>
          <p className="mt-3 text-lg text-muted">
            {formatDate(b.checkIn, "weekday")} to {formatDate(b.checkOut, "weekday")} · {b.nights} {b.nights === 1 ? "night" : "nights"}
          </p>
          {status === "pending" || status === "confirmed" ? (
            <p className="mt-7">
              <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendarFile)}`} download={`el-even-${b.ref}.ics`} className="link-draw eyebrow">
                Add to your calendar
              </a>
            </p>
          ) : null}
        </div>
      </div>

      {banner ? (
        <p role="status" className={`mt-8 border-l-2 px-4 py-3 ${banner.tone === "ok" ? "border-ok bg-ok/5 text-ok" : "border-warn bg-warn/5 text-ink"}`}>{banner.text}</p>
      ) : null}
      {account && !account.passwordSet ? (
        <section className="mt-8 max-w-xl border border-stone bg-white p-6" aria-labelledby="save-booking">
          <h2 id="save-booking" className="display text-2xl">Keep this booking within reach</h2>
          <ChoosePassword id="bk" />
        </section>
      ) : null}
      {status === "pending" && b.holdExpiresAt && !processing ? (
        <p className="mt-4 text-muted">Your dates are held until {formatDateTime(b.holdExpiresAt)} (Rome time).</p>
      ) : null}
      {status === "expired" ? (
        <p className="mt-8 border-l-2 border-rosso bg-rosso/5 px-4 py-3 text-rosso-deep">
          The hold on these dates has lapsed and they are back on sale. <Link href={`/book?unit=${b.unitId}&in=${b.checkIn}&out=${b.checkOut}&adults=${b.adults}&children=${b.children}`} className="link">Book again</Link>
        </p>
      ) : null}

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-12">
          <section aria-labelledby="b-details">
            <h2 id="b-details" className="display text-3xl">Booking details</h2>
            <dl className="mt-4 divide-y divide-stone border-y border-stone">
              {[
                ["Reference", b.ref],
                ["Guest", b.guestName],
                ["Guests", `${b.adults} ${b.adults === 1 ? "adult" : "adults"}${b.children ? `, ${b.children} ${b.children === 1 ? "child" : "children"}` : ""}`],
                ["Check-in", settings.stay.checkInFrom ? `${formatDate(b.checkIn)}, from ${settings.stay.checkInFrom}` : formatDate(b.checkIn)],
                ["Check-out", settings.stay.checkOutBy ? `${formatDate(b.checkOut)}, by ${settings.stay.checkOutBy}` : formatDate(b.checkOut)],
                ["Payment method", PAYMENT_CHOICE_LABELS[b.paymentChoice]],
                ...(b.guestNote ? [["Your note", b.guestNote]] : []),
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-6 py-3">
                  <dt className="text-muted">{k}</dt>
                  <dd className="max-w-[65%] text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {canRequest ? (
            <section aria-labelledby="b-request">
              <h2 id="b-request" className="display text-3xl">Ask the team</h2>
              <p className="mt-2 text-muted">Service, housekeeping, a repair, or anything else. Your message goes straight to the team responsible.</p>
              <ActionForm action={createRequest} resetOnSuccess className="mt-5 grid gap-4">
                <input type="hidden" name="ref" value={b.ref} />
                <div>
                  <label className="label" htmlFor="r-category">What do you need?</label>
                  <select id="r-category" name="category" className="field" required defaultValue="">
                    <option value="" disabled>Choose…</option>
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="r-details">Details</label>
                  <textarea id="r-details" name="details" className="field min-h-24" required maxLength={2000} />
                </div>
                <div>
                  <label className="label" htmlFor="r-when">When <span className="normal-case tracking-normal">(optional)</span></label>
                  <input id="r-when" name="when" className="field" maxLength={80} placeholder="e.g. tomorrow at 8:00" />
                </div>
                <div><SubmitButton pendingLabel="Sending…">Send request</SubmitButton></div>
              </ActionForm>

              <details className="mt-10 border-y border-stone py-4">
                <summary className="cursor-pointer font-semibold">Something is wrong? Report a problem to the manager</summary>
                <ActionForm action={createComplaint} resetOnSuccess className="mt-5 grid gap-4">
                  <input type="hidden" name="ref" value={b.ref} />
                  <div>
                    <label className="label" htmlFor="k-subject">In a few words</label>
                    <input id="k-subject" name="subject" className="field" required maxLength={140} />
                  </div>
                  <div>
                    <label className="label" htmlFor="k-body">What happened</label>
                    <textarea id="k-body" name="body" className="field min-h-32" required minLength={10} maxLength={4000} />
                  </div>
                  <div><SubmitButton className="btn btn-ink" pendingLabel="Sending…">Send to the manager</SubmitButton></div>
                </ActionForm>
              </details>
            </section>
          ) : null}

          {mine.length ? (
            <section aria-labelledby="b-tickets">
              <h2 id="b-tickets" className="display text-3xl">Your requests for this stay</h2>
              <ul className="mt-4 divide-y divide-stone border-y border-stone">
                {mine.map((t) => (
                  <li key={t.id}>
                    <Link href={`/account/requests/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-travertine sm:px-4">
                      <span><span className="text-muted">#{t.number} · {KIND_LABELS[t.kind]} · </span>{t.subject}</span>
                      <TicketBadge status={t.status} labels={GUEST_TICKET_LABELS} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-8 self-start">
          <section className="bg-travertine p-6 sm:p-8" aria-labelledby="b-payment">
            <h2 id="b-payment" className="eyebrow text-brass">Payment</h2>
            <dl className="mt-4 space-y-2">
              <div className="flex justify-between"><dt className="text-muted">{b.nights} × {formatMoney(b.nightlyRateCents)}</dt><dd>{formatMoney(b.totalCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Paid</dt><dd>{formatMoney(paidCents)}</dd></div>
              <div className="flex items-baseline justify-between border-t border-stone pt-3"><dt className="eyebrow">Balance due</dt><dd className="display text-3xl">{formatMoney(Math.max(0, balanceCents))}</dd></div>
            </dl>
            {canPayOnline ? (
              <ActionForm action={payBooking} className="mt-5">
                <input type="hidden" name="ref" value={b.ref} />
                <SubmitButton className="btn btn-primary w-full" pendingLabel="Opening secure payment…">Pay {formatMoney(balanceCents)} now</SubmitButton>
                <p className="mt-2 text-sm text-muted">Secure payment page by Stripe: card, Apple Pay, Google Pay and other methods.</p>
              </ActionForm>
            ) : null}
            {balanceCents > 0 && b.paymentChoice === "bank_transfer" && bank.enabled && bank.iban && status !== "cancelled" && status !== "expired" ? (
              <div className="mt-5 border-t border-stone pt-4 text-sm">
                <p className="font-semibold">Bank transfer details</p>
                <dl className="mt-2 space-y-1">
                  <div><dt className="inline text-muted">Account holder: </dt><dd className="inline">{bank.accountHolder}</dd></div>
                  <div><dt className="inline text-muted">IBAN: </dt><dd className="inline break-all font-mono">{bank.iban}</dd></div>
                  {bank.bic ? <div><dt className="inline text-muted">BIC: </dt><dd className="inline font-mono">{bank.bic}</dd></div> : null}
                  <div><dt className="inline text-muted">Reference: </dt><dd className="inline font-mono">{b.ref}</dd></div>
                </dl>
              </div>
            ) : null}
            {payments.length ? (
              <ul className="mt-5 space-y-2 border-t border-stone pt-4 text-sm">
                {payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3">
                    <span className="text-muted">{formatDateTime(p.createdAt)} · {PAYMENT_METHOD_LABELS[p.method]}{p.status !== "succeeded" ? ` · ${p.status}` : p.amountCents < 0 ? " · refund" : ""}</span>
                    <span>{formatMoney(p.amountCents)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {canCancel ? (
            <details className="border-y border-stone py-4">
              <summary className="cursor-pointer font-semibold">Cancel this booking</summary>
              <ActionForm action={cancelBooking} className="mt-4 grid gap-3" confirm={hasMoney ? undefined : "Cancel this booking? Your dates will be released."}>
                <input type="hidden" name="ref" value={b.ref} />
                {hasMoney ? (
                  <>
                    <p className="text-sm text-muted">This booking has a payment, so the team handles the cancellation and any refund. Tell them why, if you wish.</p>
                    <textarea name="reason" className="field min-h-20" maxLength={1500} aria-label="Reason for cancelling (optional)" />
                  </>
                ) : (
                  <p className="text-sm text-muted">Nothing has been paid, so you can release the dates yourself.</p>
                )}
                <div><SubmitButton className="btn btn-outline btn-sm">{hasMoney ? "Request cancellation" : "Cancel booking"}</SubmitButton></div>
              </ActionForm>
            </details>
          ) : null}

          <p className="text-sm text-muted">
            Questions? <a className="link" href={`mailto:${property.contact.email}?subject=${encodeURIComponent(`Booking ${b.ref}`)}`}>{property.contact.email}</a>
          </p>
        </aside>
      </div>
    </div>
  );
}
