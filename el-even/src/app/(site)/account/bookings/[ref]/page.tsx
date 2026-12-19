import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cancelBooking, createComplaint, createRequest, payBooking } from "@/actions/guest";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ChoosePassword } from "@/components/choose-password";
import { BookingBadge, liveStatus, TicketBadge } from "@/components/badges";
import { db } from "@/db";
import { tickets, users } from "@/db/schema";
import { publicHouse } from "@/content/house";
import { localizeHouse, localizeProperty } from "@/content/localize";
import { findUnit, placeholdersVisible } from "@/content/units";
import { Photo } from "@/components/photo";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { requireGuest } from "@/lib/auth";
import { getBookingByRef } from "@/lib/bookings";
import { applyCheckoutSession, stripe } from "@/lib/payments";
import { getSettings, stripeConfigured } from "@/lib/settings";
import { arrivalWindow, occasion } from "@/lib/stay-options";
import { SERVICE_CATEGORIES } from "@/lib/tickets";
import { localSubject as guestSubject } from "@/i18n/stored";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.account.booking.metaTitle, robots: { index: false } };
}

/** Text in a calendar file: backslashes, commas, semicolons and line breaks escaped. */
const icsText = (s: string) => s.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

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
  const { locale, m, f } = await getI18n();
  const t = m.account.booking;
  const property = localizeProperty(locale);
  const eta = arrivalWindow(b.arrivalWindow);
  const purpose = occasion(b.occasion);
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
  const original = publicHouse();
  const house = original ? localizeHouse(original, locale) : null;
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
    `SUMMARY:${icsText(fmt(t.calendar.summary, { property: property.name, room: unitName }))}`,
    `DESCRIPTION:${icsText(fmt(t.calendar.description, { ref: b.ref }))}`,
    ...(house ? [`LOCATION:${house.address.street}\\, ${house.address.postcode} ${house.address.city}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const banner =
    status === "confirmed" && sp.checkout === "success"
      ? { tone: "ok", text: t.banner.paid }
      : processing
        ? { tone: "warn", text: t.banner.processing }
        : sp.checkout === "cancelled"
          ? { tone: "warn", text: t.banner.cancelled }
          : sp.checkout === "unavailable"
            ? { tone: "warn", text: t.banner.unavailable }
            : sp.new && status === "pending"
              ? { tone: "ok", text: t.banner.received }
              : null;

  return (
    <div className="shell py-12 sm:py-16">
      <nav aria-label={m.account.breadcrumb} className="text-sm text-muted">
        <Link href="/account" className="hover:underline">{m.account.myStay}</Link> / <span aria-current="page">{b.ref}</span>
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
            <p className="eyebrow text-brass">{fmt(t.reservation, { ref: b.ref })}</p>
            <BookingBadge status={status} labels={m.common.status.booking} />
          </div>
          <h1 className="display mt-5 text-5xl sm:text-7xl">{unitName}</h1>
          <p className="mt-3 text-lg text-muted">
            {fmt(t.stay, { from: f.date(b.checkIn, "weekday"), to: f.date(b.checkOut, "weekday"), nights: f.plural(b.nights, m.common.count.nights) })}
          </p>
          {status === "pending" || status === "confirmed" ? (
            <p className="mt-7">
              <a href={`data:text/calendar;charset=utf-8,${encodeURIComponent(calendarFile)}`} download={`el-even-${b.ref}.ics`} className="link-draw eyebrow">
                {t.calendar.link}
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
          <h2 id="save-booking" className="display text-2xl">{t.keep}</h2>
          <ChoosePassword id="bk" />
        </section>
      ) : null}
      {status === "pending" && b.holdExpiresAt && !processing ? (
        <p className="mt-4 text-muted">{fmt(t.heldUntil, { when: f.dateTime(b.holdExpiresAt) })}</p>
      ) : null}
      {status === "expired" ? (
        <p className="mt-8 border-l-2 border-rosso bg-rosso/5 px-4 py-3 text-rosso-deep">
          {rich(t.expired, { a: (c) => <Link href={`/book?unit=${b.unitId}&in=${b.checkIn}&out=${b.checkOut}&adults=${b.adults}&children=${b.children}`} className="link">{c}</Link> })}
        </p>
      ) : null}

      <div className="mt-10 grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-12">
          <section aria-labelledby="b-details">
            <h2 id="b-details" className="display text-3xl">{t.details.title}</h2>
            <dl className="mt-4 divide-y divide-stone border-y border-stone">
              {[
                [t.details.reference, b.ref],
                [t.details.guest, b.guestName],
                [t.details.guests, [f.plural(b.adults, m.common.count.adults), b.children ? f.plural(b.children, m.common.count.children) : null].filter(Boolean).join(", ")],
                [t.details.checkIn, settings.stay.checkInFrom ? fmt(t.details.checkInFrom, { date: f.date(b.checkIn), time: settings.stay.checkInFrom }) : f.date(b.checkIn)],
                [t.details.checkOut, settings.stay.checkOutBy ? fmt(t.details.checkOutBy, { date: f.date(b.checkOut), time: settings.stay.checkOutBy }) : f.date(b.checkOut)],
                [t.details.paymentMethod, m.common.payment.choice[b.paymentChoice]],
                ...(eta ? [[t.details.arrival, m.common.arrival[eta]]] : []),
                ...(purpose ? [[t.details.occasion, m.common.occasion[purpose]]] : []),
                ...(b.guestNote ? [[t.details.note, b.guestNote]] : []),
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
              <h2 id="b-request" className="display text-3xl">{t.ask.title}</h2>
              <p className="mt-2 text-muted">{t.ask.lead}</p>
              <ActionForm action={createRequest} resetOnSuccess className="mt-5 grid gap-4">
                <input type="hidden" name="ref" value={b.ref} />
                <div>
                  <label className="label" htmlFor="r-category">{t.ask.category}</label>
                  <select id="r-category" name="category" className="field" required defaultValue="">
                    <option value="" disabled>{t.ask.choose}</option>
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>{m.common.ticket.categories[c.value].label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="r-details">{t.ask.details}</label>
                  <textarea id="r-details" name="details" className="field min-h-24" required maxLength={2000} />
                </div>
                <div>
                  <label className="label" htmlFor="r-when">{rich(t.ask.when, { small: (c) => <span className="normal-case tracking-normal">{c}</span> })}</label>
                  <input id="r-when" name="when" className="field" maxLength={80} placeholder={t.ask.whenPlaceholder} />
                </div>
                <div><SubmitButton pendingLabel={t.ask.sending}>{t.ask.send}</SubmitButton></div>
              </ActionForm>

              <details className="mt-10 border-y border-stone py-4">
                <summary className="cursor-pointer font-semibold">{t.problem.summary}</summary>
                <ActionForm action={createComplaint} resetOnSuccess className="mt-5 grid gap-4">
                  <input type="hidden" name="ref" value={b.ref} />
                  <div>
                    <label className="label" htmlFor="k-subject">{t.problem.subject}</label>
                    <input id="k-subject" name="subject" className="field" required maxLength={140} />
                  </div>
                  <div>
                    <label className="label" htmlFor="k-body">{t.problem.body}</label>
                    <textarea id="k-body" name="body" className="field min-h-32" required minLength={10} maxLength={4000} />
                  </div>
                  <div><SubmitButton className="btn btn-ink" pendingLabel={t.problem.sending}>{t.problem.send}</SubmitButton></div>
                </ActionForm>
              </details>
            </section>
          ) : null}

          {mine.length ? (
            <section aria-labelledby="b-tickets">
              <h2 id="b-tickets" className="display text-3xl">{t.requests}</h2>
              <ul className="mt-4 divide-y divide-stone border-y border-stone">
                {mine.map((r) => (
                  <li key={r.id}>
                    <Link href={`/account/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-travertine sm:px-4">
                      <span><span className="text-muted">{fmt(m.account.ticketMeta, { number: r.number, kind: m.common.ticket.kind[r.kind] })} · </span>{guestSubject(r.subject, m)}</span>
                      <TicketBadge status={r.status} labels={m.account.ticketStatus} />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="space-y-8 self-start">
          <section className="bg-travertine p-6 sm:p-8" aria-labelledby="b-payment">
            <h2 id="b-payment" className="eyebrow text-brass">{t.payment.title}</h2>
            <dl className="mt-4 space-y-2">
              <div className="flex justify-between"><dt className="text-muted">{fmt(t.payment.nightsRate, { n: b.nights, rate: f.money(b.nightlyRateCents) })}</dt><dd>{f.money(b.totalCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.payment.paid}</dt><dd>{f.money(paidCents)}</dd></div>
              <div className="flex items-baseline justify-between border-t border-stone pt-3"><dt className="eyebrow">{t.payment.balance}</dt><dd className="display text-3xl">{f.money(Math.max(0, balanceCents))}</dd></div>
            </dl>
            {canPayOnline ? (
              <ActionForm action={payBooking} className="mt-5">
                <input type="hidden" name="ref" value={b.ref} />
                <SubmitButton className="btn btn-primary w-full" pendingLabel={t.payment.opening}>{fmt(t.payment.pay, { amount: f.money(balanceCents) })}</SubmitButton>
                <p className="mt-2 text-sm text-muted">{t.payment.secure}</p>
              </ActionForm>
            ) : null}
            {balanceCents > 0 && b.paymentChoice === "bank_transfer" && bank.enabled && bank.iban && status !== "cancelled" && status !== "expired" ? (
              <div className="mt-5 border-t border-stone pt-4 text-sm">
                <p className="font-semibold">{t.payment.bank.title}</p>
                <dl className="mt-2 space-y-1">
                  <div><dt className="inline text-muted">{t.payment.bank.holder} </dt><dd className="inline">{bank.accountHolder}</dd></div>
                  <div><dt className="inline text-muted">{t.payment.bank.iban} </dt><dd className="inline break-all font-mono">{bank.iban}</dd></div>
                  {bank.bic ? <div><dt className="inline text-muted">{t.payment.bank.bic} </dt><dd className="inline font-mono">{bank.bic}</dd></div> : null}
                  <div><dt className="inline text-muted">{t.payment.bank.reference} </dt><dd className="inline font-mono">{b.ref}</dd></div>
                </dl>
              </div>
            ) : null}
            {payments.length ? (
              <ul className="mt-5 space-y-2 border-t border-stone pt-4 text-sm">
                {payments.map((p) => (
                  <li key={p.id} className="flex justify-between gap-3">
                    <span className="text-muted">{[f.dateTime(p.createdAt), m.common.payment.method[p.method], p.status !== "succeeded" ? t.payment.status[p.status] : p.amountCents < 0 ? t.payment.refund : null].filter(Boolean).join(" · ")}</span>
                    <span>{f.money(p.amountCents)}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {canCancel ? (
            <details className="border-y border-stone py-4">
              <summary className="cursor-pointer font-semibold">{t.cancel.summary}</summary>
              <ActionForm action={cancelBooking} className="mt-4 grid gap-3" confirm={hasMoney ? undefined : t.cancel.confirm}>
                <input type="hidden" name="ref" value={b.ref} />
                {hasMoney ? (
                  <>
                    <p className="text-sm text-muted">{t.cancel.paid}</p>
                    <textarea name="reason" className="field min-h-20" maxLength={1500} aria-label={t.cancel.reason} />
                  </>
                ) : (
                  <p className="text-sm text-muted">{t.cancel.unpaid}</p>
                )}
                <div><SubmitButton className="btn btn-outline btn-sm">{hasMoney ? t.cancel.request : t.cancel.cancel}</SubmitButton></div>
              </ActionForm>
            </details>
          ) : null}

          <p className="text-sm text-muted">
            {rich(fmt(t.questions, { email: property.contact.email }), { a: (c) => <a className="link" href={`mailto:${property.contact.email}?subject=${encodeURIComponent(fmt(t.emailSubject, { ref: b.ref }))}`}>{c}</a> })}
          </p>
        </aside>
      </div>
    </div>
  );
}
