import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { changeBookingStatus, recordPayment, refundPayment, saveStaffNote } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { BookingBadge, liveStatus, PAYMENT_CHOICE_LABELS, PAYMENT_METHOD_LABELS, TicketBadge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { tickets, type BookingStatus } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { allowedTransitions, getBookingByRef } from "@/lib/bookings";
import { formatDate, formatDateTime, formatMoney } from "@/lib/dates";
import { can } from "@/lib/permissions";
import { KIND_LABELS, TICKET_STATUS_LABELS } from "@/lib/tickets";

export const metadata = { title: "Reservation" };

const NEXT_LABELS: Partial<Record<BookingStatus, string>> = { confirmed: "Confirm", checked_in: "Check in", checked_out: "Check out", cancelled: "Cancel booking" };

export default async function ReservationPage({ params }: { params: Promise<{ ref: string }> }) {
  const user = await requireStaff("reservations");
  const detail = await getBookingByRef((await params).ref);
  if (!detail) notFound();
  const { booking: b, unitName, payments, paidCents, balanceCents } = detail;
  const status = liveStatus(b);
  const related = await db.select().from(tickets).where(eq(tickets.bookingId, b.id)).orderBy(desc(tickets.updatedAt));
  const mayRefund = can(user.role, "refunds");

  return (
    <>
      <p className="mb-3 text-sm"><Link href="/staff/reservations" className="link">Reservations</Link> / {b.ref}</p>
      <StaffTitle title={b.guestName} lead={`${unitName} · ${formatDate(b.checkIn, "weekday")} to ${formatDate(b.checkOut, "weekday")} · ${b.nights} ${b.nights === 1 ? "night" : "nights"}`}>
        <BookingBadge status={status} />
      </StaffTitle>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Panel title="Status">
            {allowedTransitions(status).length ? (
              <div className="flex flex-wrap gap-2">
                {allowedTransitions(status).map((next) => (
                  <ActionForm key={next} action={changeBookingStatus} confirm={next === "cancelled" ? "Cancel this booking and release the dates? Refunds are handled separately under Payments." : undefined}>
                    <input type="hidden" name="booking" value={b.id} />
                    <input type="hidden" name="next" value={next} />
                    <SubmitButton className={next === "cancelled" ? "btn btn-outline btn-sm" : "btn btn-primary btn-sm"}>{NEXT_LABELS[next]}</SubmitButton>
                  </ActionForm>
                ))}
              </div>
            ) : (
              <p className="text-muted">No further steps for this booking.</p>
            )}
            {status === "pending" && b.holdExpiresAt ? <p className="mt-3 text-sm text-muted">Dates held until {formatDateTime(b.holdExpiresAt)}. Confirming, or recording a payment, makes the booking firm.</p> : null}
            {status === "expired" ? <p className="mt-3 text-sm text-muted">The hold lapsed. Confirming reinstates the booking if the dates are still free.</p> : null}
          </Panel>

          <Panel title="Guest and stay">
            <dl className="divide-y divide-stone">
              {[
                ["Reference", b.ref],
                ["Email", <a key="e" className="link" href={`mailto:${b.guestEmail}?subject=${encodeURIComponent(`Your El-Even booking ${b.ref}`)}`}>{b.guestEmail}</a>],
                ["Telephone", b.guestPhone ? <a key="t" className="link" href={`tel:${b.guestPhone}`}>{b.guestPhone}</a> : "Not given"],
                ["Guests", `${b.adults} adults, ${b.children} children`],
                ["Booked", `${formatDateTime(b.createdAt)} · ${b.source === "web" ? "website" : "by staff"}${b.userId ? " · has guest account" : ""}`],
                ["Guest's note", b.guestNote || "None"],
              ].map(([k, v]) => (
                <div key={String(k)} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr]">
                  <dt className="text-muted">{k}</dt>
                  <dd className="whitespace-pre-wrap">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>

          <Panel title="Internal note (never shown to the guest)">
            <ActionForm action={saveStaffNote} className="grid gap-3">
              <input type="hidden" name="booking" value={b.id} />
              <textarea name="note" className="field min-h-24" defaultValue={b.staffNote ?? ""} aria-label="Internal note" maxLength={3000} />
              <div><SubmitButton className="btn btn-ink btn-sm">Save note</SubmitButton></div>
            </ActionForm>
          </Panel>

          {related.length ? (
            <Panel title="Requests and complaints for this stay">
              <ul className="divide-y divide-stone">
                {related.map((t) => (
                  <li key={t.id}>
                    <Link href={`/staff/requests/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 py-2.5 hover:bg-travertine">
                      <span><span className="text-muted">#{t.number} · {KIND_LABELS[t.kind]} · </span>{t.subject}</span>
                      <TicketBadge status={t.status} labels={TICKET_STATUS_LABELS} />
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>

        <div className="space-y-6">
          <Panel title="Payments">
            <dl className="space-y-1.5">
              <div className="flex justify-between"><dt className="text-muted">{b.nights} × {formatMoney(b.nightlyRateCents)}</dt><dd>{formatMoney(b.totalCents)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Received</dt><dd>{formatMoney(paidCents)}</dd></div>
              <div className="flex items-baseline justify-between border-t border-stone pt-2"><dt className="font-semibold">Balance due</dt><dd className="display text-3xl">{formatMoney(balanceCents)}</dd></div>
            </dl>
            <p className="mt-2 text-sm text-muted">Guest chose: {PAYMENT_CHOICE_LABELS[b.paymentChoice]}</p>

            {payments.length ? (
              <ul className="mt-4 divide-y divide-stone border-y border-stone">
                {payments.map((p) => (
                  <li key={p.id} className="py-3">
                    <div className="flex justify-between gap-3">
                      <span>{PAYMENT_METHOD_LABELS[p.method]}{p.methodDetail ? ` · ${p.methodDetail}` : ""}{p.status !== "succeeded" ? ` · ${p.status}` : ""}</span>
                      <strong className={p.amountCents < 0 ? "text-rosso-deep" : ""}>{formatMoney(p.amountCents)}</strong>
                    </div>
                    <p className="text-sm text-muted">{formatDateTime(p.createdAt)}{p.note ? ` · ${p.note}` : ""}</p>
                    {mayRefund && p.method === "stripe" && p.status === "succeeded" && p.amountCents > 0 ? (
                      <details className="mt-2">
                        <summary className="cursor-pointer text-sm underline underline-offset-4">Refund to the guest’s payment method</summary>
                        <ActionForm action={refundPayment} className="mt-2 flex flex-wrap items-end gap-2" confirm="Send this refund? It cannot be undone.">
                          <input type="hidden" name="kind" value="stripe" />
                          <input type="hidden" name="payment" value={p.id} />
                          <div><label className="label" htmlFor={`refund-${p.id}`}>Amount (€)</label><input id={`refund-${p.id}`} name="amount" className="field w-32" inputMode="decimal" defaultValue={(p.amountCents / 100).toFixed(2)} required /></div>
                          <SubmitButton className="btn btn-outline btn-sm">Refund</SubmitButton>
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
                <p className="font-semibold">Record a payment received</p>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label" htmlFor="pay-amount">Amount (€)</label><input id="pay-amount" name="amount" className="field" inputMode="decimal" defaultValue={(balanceCents / 100).toFixed(2)} required /></div>
                  <div>
                    <label className="label" htmlFor="pay-method">Method</label>
                    <select id="pay-method" name="method" className="field" required>
                      <option value="bank_transfer">Bank transfer</option>
                      <option value="card_terminal">Card terminal</option>
                      <option value="cash">Cash</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
                <div><label className="label" htmlFor="pay-note">Note (optional)</label><input id="pay-note" name="note" className="field" maxLength={300} /></div>
                <div><SubmitButton className="btn btn-ink btn-sm">Record payment</SubmitButton></div>
              </ActionForm>
            ) : null}

            {mayRefund && paidCents > 0 ? (
              <details className="mt-5 border-t border-stone pt-3">
                <summary className="cursor-pointer text-sm underline underline-offset-4">Record a refund given outside the website</summary>
                <ActionForm action={refundPayment} resetOnSuccess className="mt-3 grid gap-3">
                  <input type="hidden" name="kind" value="manual" />
                  <input type="hidden" name="booking" value={b.id} />
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="label" htmlFor="rf-amount">Amount (€)</label><input id="rf-amount" name="amount" className="field" inputMode="decimal" required /></div>
                    <div>
                      <label className="label" htmlFor="rf-method">Returned by</label>
                      <select id="rf-method" name="method" className="field"><option value="bank_transfer">Bank transfer</option><option value="cash">Cash</option><option value="card_terminal">Card terminal</option><option value="other">Other</option></select>
                    </div>
                  </div>
                  <div><SubmitButton className="btn btn-outline btn-sm">Record refund</SubmitButton></div>
                </ActionForm>
              </details>
            ) : null}
          </Panel>
        </div>
      </div>
    </>
  );
}
