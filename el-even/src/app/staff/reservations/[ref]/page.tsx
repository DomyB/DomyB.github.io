import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { changeBookingStatus, recordPayment, refundPayment, saveStaffNote } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { BookingBadge, liveStatus, TicketBadge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { tickets, type BookingStatus } from "@/db/schema";
import { i18nFor } from "@/i18n";
import { isLocale, LOCALE_NAMES } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { allowedTransitions, getBookingByRef } from "@/lib/bookings";
import { can } from "@/lib/permissions";
import { arrivalWindow, occasion } from "@/lib/stay-options";
import { localSubject } from "@/i18n/stored";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.reservation.metaTitle };
}

const MANUAL_METHODS = ["bank_transfer", "card_terminal", "cash", "other"] as const;
const REFUND_METHODS = ["bank_transfer", "cash", "card_terminal", "other"] as const;

export default async function ReservationPage({ params }: { params: Promise<{ ref: string }> }) {
  const user = await requireStaff("reservations");
  const { m, f } = await getI18n();
  const t = m.staff.reservation;
  const detail = await getBookingByRef((await params).ref);
  if (!detail) notFound();
  const { booking: b, unitName, payments, paidCents, balanceCents } = detail;
  const status = liveStatus(b);
  const related = await db.select().from(tickets).where(eq(tickets.bookingId, b.id)).orderBy(desc(tickets.updatedAt));
  const mayRefund = can(user.role, "refunds");
  const nextLabels: Partial<Record<BookingStatus, string>> = t.next;
  const arrival = arrivalWindow(b.arrivalWindow);
  const stayOccasion = occasion(b.occasion);
  // An email the team starts from here is to the guest, so its subject is in the guest's language.
  const mailSubject = fmt(i18nFor(isLocale(b.locale) ? b.locale : "en").m.staff.reservation.mailSubject, { ref: b.ref });
  const facts: [string, React.ReactNode][] = [
    [t.reference, b.ref],
    [t.email, <a key="e" className="link" href={`mailto:${b.guestEmail}?subject=${encodeURIComponent(mailSubject)}`}>{b.guestEmail}</a>],
    [t.telephone, b.guestPhone ? <a key="t" className="link" href={`tel:${b.guestPhone}`}>{b.guestPhone}</a> : t.notGiven],
    [t.guests, fmt(t.guestsValue, { adults: f.plural(b.adults, m.common.count.adults), children: f.plural(b.children, m.common.count.children) })],
    [t.booked, [f.dateTime(b.createdAt), b.source === "web" ? t.sourceWeb : t.sourceStaff, b.userId ? t.hasAccount : null].filter(Boolean).join(" · ")],
    ...(arrival ? [[t.expectedArrival, m.common.arrival[arrival]] as [string, React.ReactNode]] : []),
    ...(stayOccasion ? [[t.occasion, m.common.occasion[stayOccasion]] as [string, React.ReactNode]] : []),
    ...(isLocale(b.locale) ? [[t.language, LOCALE_NAMES[b.locale]] as [string, React.ReactNode]] : []),
    [t.guestNote, b.guestNote || t.none],
  ];

  return (
    <>
      <p className="mb-3 text-sm"><Link href="/staff/reservations" className="link">{t.breadcrumb}</Link> / {b.ref}</p>
      <StaffTitle title={b.guestName} lead={fmt(t.lead, { room: unitName, from: f.date(b.checkIn, "weekday"), to: f.date(b.checkOut, "weekday"), nights: f.plural(b.nights, m.common.count.nights) })}>
        <BookingBadge status={status} labels={m.common.status.booking} />
      </StaffTitle>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Panel title={t.statusTitle}>
            {allowedTransitions(status).length ? (
              <div className="flex flex-wrap gap-2">
                {allowedTransitions(status).map((next) => (
                  <ActionForm key={next} action={changeBookingStatus} confirm={next === "cancelled" ? t.confirmCancel : undefined}>
                    <input type="hidden" name="booking" value={b.id} />
                    <input type="hidden" name="next" value={next} />
                    <SubmitButton className={next === "cancelled" ? "btn btn-outline btn-sm" : "btn btn-primary btn-sm"}>{nextLabels[next]}</SubmitButton>
                  </ActionForm>
                ))}
              </div>
            ) : (
              <p className="text-muted">{t.noSteps}</p>
            )}
            {status === "pending" && b.holdExpiresAt ? <p className="mt-3 text-sm text-muted">{fmt(t.heldUntil, { when: f.dateTime(b.holdExpiresAt) })}</p> : null}
            {status === "expired" ? <p className="mt-3 text-sm text-muted">{t.holdLapsed}</p> : null}
          </Panel>

          <Panel title={t.guestTitle}>
            <dl className="divide-y divide-stone">
              {facts.map(([k, v]) => (
                <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
                  <dt className="text-muted">{k}</dt>
                  <dd className="whitespace-pre-wrap">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title={t.noteTitle}>
            <ActionForm action={saveStaffNote} className="grid gap-3">
              <input type="hidden" name="booking" value={b.id} />
              <textarea name="note" className="field min-h-24" defaultValue={b.staffNote ?? ""} aria-label={t.noteLabel} maxLength={3000} />
              <div><SubmitButton className="btn btn-ink btn-sm">{t.saveNote}</SubmitButton></div>
            </ActionForm>
          </Panel>

          {related.length ? (
            <Panel title={t.relatedTitle}>
              <ul className="divide-y divide-stone">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link href={`/staff/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 py-2.5 hover:bg-travertine">
                      <span><span className="text-muted">#{r.number} · {m.common.ticket.kind[r.kind]} · </span>{localSubject(r.subject, m)}</span>
                      <TicketBadge status={r.status} labels={m.common.status.ticket} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-6">
          <Panel title={t.paymentsTitle}>
            <dl className="space-y-1.5">
              <div className="flex justify-between"><dt className="text-muted">{b.nights} × {f.money(b.nightlyRateCents)}</dt><dd>{f.money(b.totalCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">{t.received}</dt><dd>{f.money(paidCents)}</dd></div>
              <div className="flex items-baseline justify-between border-t border-stone pt-2"><dt className="font-semibold">{t.balanceDue}</dt><dd className="display text-3xl">{f.money(balanceCents)}</dd></div>
            </dl>
            <p className="mt-2 text-sm text-muted">{fmt(t.guestChose, { choice: m.common.payment.choice[b.paymentChoice] })}</p>

            {payments.length ? (
              <ul className="mt-4 divide-y divide-stone border-y border-stone">
                {payments.map((p) => (
                  <li key={p.id} className="py-3">
                    <div className="flex justify-between gap-3">
                      <span>{m.common.payment.method[p.method]}{p.methodDetail ? ` · ${p.methodDetail === "card" ? m.common.payment.card : p.methodDetail}` : ""}{p.status !== "succeeded" ? ` · ${t.paymentStatus[p.status]}` : ""}</span>
                      <strong className={p.amountCents < 0 ? "text-rosso-deep" : ""}>{f.money(p.amountCents)}</strong>
                    </div>
                    <p className="text-sm text-muted">{f.dateTime(p.createdAt)}{p.note ? ` · ${p.note}` : ""}</p>
                    {mayRefund && p.method === "stripe" && p.status === "succeeded" && p.amountCents > 0 ? (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm underline underline-offset-4">{t.refundToMethod}</summary>
                        <ActionForm action={refundPayment} className="mt-2 flex flex-wrap items-end gap-2" confirm={t.confirmRefund}>
                          <input type="hidden" name="kind" value="stripe" />
                          <input type="hidden" name="payment" value={p.id} />
                          <div><label className="label" htmlFor={`refund-${p.id}`}>{t.amount}</label><input id={`refund-${p.id}`} name="amount" className="field w-32" inputMode="decimal" defaultValue={(p.amountCents / 100).toFixed(2)} required /></div>
                          <SubmitButton className="btn btn-outline btn-sm">{t.refund}</SubmitButton>
                        </ActionForm>
                      </details>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}

            {balanceCents > 0 && status !== "cancelled" ? (
              <ActionForm action={recordPayment} resetOnSuccess className="mt-5 grid gap-3">
                <input type="hidden" name="booking" value={b.id} />
                <p className="font-semibold">{t.recordTitle}</p>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label" htmlFor="pay-amount">{t.amount}</label><input id="pay-amount" name="amount" className="field" inputMode="decimal" defaultValue={(balanceCents / 100).toFixed(2)} required /></div>
                  <div>
                    <label className="label" htmlFor="pay-method">{t.method}</label>
                    <select id="pay-method" name="method" className="field" required>
                      {MANUAL_METHODS.map((method) => <option key={method} value={method}>{m.common.payment.method[method]}</option>)}
                    </select>
                  </div>
                </div>
                <div><label className="label" htmlFor="pay-note">{t.note}</label><input id="pay-note" name="note" className="field" maxLength={300} /></div>
                <div><SubmitButton className="btn btn-ink btn-sm">{t.recordPayment}</SubmitButton></div>
              </ActionForm>
            ) : null}

            {mayRefund && paidCents > 0 ? (
              <details className="mt-5 border-t border-stone pt-3">
                <summary className="cursor-pointer text-sm underline underline-offset-4">{t.recordRefundTitle}</summary>
                <ActionForm action={refundPayment} resetOnSuccess className="mt-3 grid gap-3">
                  <input type="hidden" name="kind" value="manual" />
                  <input type="hidden" name="booking" value={b.id} />
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="label" htmlFor="rf-amount">{t.amount}</label><input id="rf-amount" name="amount" className="field" inputMode="decimal" required /></div>
                    <div>
                      <label className="label" htmlFor="rf-method">{t.returnedBy}</label>
                      <select id="rf-method" name="method" className="field">{REFUND_METHODS.map((method) => <option key={method} value={method}>{m.common.payment.method[method]}</option>)}</select>
                    </div>
                  </div>
                  <div><SubmitButton className="btn btn-outline btn-sm">{t.recordRefund}</SubmitButton></div>
                </ActionForm>
              </details>
            ) : null}
          </Panel>
        </div>
      </div>
    </>
  );
}
