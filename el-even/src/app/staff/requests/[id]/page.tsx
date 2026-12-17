import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateTicket } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge, TicketBadge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { bookings, ticketMessages, tickets, units, users, type TicketStatus } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { canSeeTicket } from "@/lib/permissions";
import { DEPARTMENT_LABELS, KIND_LABELS, TICKET_STATUS_LABELS } from "@/lib/tickets";

export const metadata = { title: "Request" };

const STEPS: Record<TicketStatus, { status: TicketStatus; label: string }[]> = {
  open: [{ status: "in_progress", label: "Start: I am on it" }, { status: "done", label: "Mark done" }],
  in_progress: [{ status: "done", label: "Mark done" }, { status: "open", label: "Hand back to the queue" }],
  done: [{ status: "closed", label: "Close" }, { status: "open", label: "Reopen" }],
  closed: [{ status: "open", label: "Reopen" }],
};

export default async function StaffTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff("tickets");
  const [row] = await db
    .select({ t: tickets, unitName: units.name, bookingRef: bookings.ref, assignee: users.name })
    .from(tickets)
    .leftJoin(units, eq(units.id, tickets.unitId))
    .leftJoin(bookings, eq(bookings.id, tickets.bookingId))
    .leftJoin(users, eq(users.id, tickets.assignedTo))
    .where(eq(tickets.id, (await params).id))
    .limit(1);
  if (!row || !canSeeTicket(user.role, row.t)) notFound();
  const { t } = row;
  const full = user.role === "owner" || user.role === "manager";
  const messages = await db.select().from(ticketMessages).where(eq(ticketMessages.ticketId, t.id)).orderBy(asc(ticketMessages.createdAt));
  // Enquiries are answered by email, so their reply box always sends one.
  const replyReachesGuest = Boolean(t.userId || t.contactEmail);

  return (
    <>
      <p className="mb-3 text-sm"><Link href={`/staff/requests?kind=${t.kind}`} className="link">Requests</Link> / #{t.number}</p>
      <StaffTitle title={t.subject} lead={`${KIND_LABELS[t.kind]} #${t.number} · ${DEPARTMENT_LABELS[t.department]} · ${formatDateTime(t.createdAt)}`}>
        <div className="flex items-center gap-2">
          {t.urgent ? <Badge tone="bad">Urgent</Badge> : null}
          <TicketBadge status={t.status} labels={TICKET_STATUS_LABELS} />
        </div>
      </StaffTitle>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title="Conversation">
            <ol className="space-y-4">
              <li className="bg-travertine p-4">
                <p className="text-sm text-muted">{full ? t.contactName : t.contactName.split(" ")[0]} · {formatDateTime(t.createdAt)}</p>
                <p className="mt-1 whitespace-pre-wrap">{t.body}</p>
              </li>
              {messages.map((m) => (
                <li key={m.id} className={m.internal ? "border border-dashed border-warn bg-warn/5 p-4" : m.fromStaff ? "border-l-2 border-rosso bg-white p-4" : "bg-travertine p-4"}>
                  <p className="text-sm text-muted">{m.authorName}{m.internal ? " · internal note" : m.fromStaff ? " · reply to guest" : " · guest"} · {formatDateTime(m.createdAt)}</p>
                  <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title="Respond">
            <ActionForm action={updateTicket} resetOnSuccess className="grid gap-3">
              <input type="hidden" name="ticket" value={t.id} />
              <textarea name="body" className="field min-h-28" required maxLength={4000} aria-label="Message" />
              <div className="flex flex-wrap gap-2">
                {replyReachesGuest ? <SubmitButton name="intent" value="reply" className="btn btn-primary btn-sm" pendingLabel="Sending…">{t.userId ? "Reply to guest" : "Reply by email"}</SubmitButton> : null}
                <SubmitButton name="intent" value="note" className="btn btn-outline btn-sm">Add internal note</SubmitButton>
              </div>
              <p className="text-sm text-muted">{replyReachesGuest ? "Replies are visible to the guest. Internal notes are seen by staff only." : "This was raised by staff; notes are internal."}</p>
            </ActionForm>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Progress">
            <div className="flex flex-wrap gap-2">
              {STEPS[t.status].map((s, i) => (
                <ActionForm key={s.status} action={updateTicket}>
                  <input type="hidden" name="ticket" value={t.id} />
                  <input type="hidden" name="intent" value="status" />
                  <input type="hidden" name="status" value={s.status} />
                  <SubmitButton className={i === 0 ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"}>{s.label}</SubmitButton>
                </ActionForm>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">{row.assignee ? `Taken by ${row.assignee}.` : "Not yet taken by anyone."}</p>
          </Panel>
          <Panel title="Details">
            <dl className="divide-y divide-stone">
              {row.unitName ? <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Apartment</dt><dd>{row.unitName}</dd></div> : null}
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">From</dt><dd>{full ? t.contactName : t.contactName.split(" ")[0]}</dd></div>
              {full && t.contactEmail ? <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Email</dt><dd><a className="link break-all" href={`mailto:${t.contactEmail}`}>{t.contactEmail}</a></dd></div> : null}
              {full && row.bookingRef ? <div className="flex justify-between gap-4 py-2"><dt className="text-muted">Booking</dt><dd><Link className="link" href={`/staff/reservations/${row.bookingRef}`}>{row.bookingRef}</Link></dd></div> : null}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
