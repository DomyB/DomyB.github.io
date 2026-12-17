import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateTicket } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge, TicketBadge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { bookings, ticketMessages, tickets, units, users, type TicketStatus } from "@/db/schema";
import { fmt } from "@/i18n/format";
import type { StaffMessages } from "@/i18n/messages/en/staff";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { canSeeTicket } from "@/lib/permissions";
import { localBody, localSubject } from "@/i18n/stored";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.request.metaTitle };
}

const STEPS: Record<TicketStatus, { status: TicketStatus; label: keyof StaffMessages["request"]["steps"] }[]> = {
  open: [{ status: "in_progress", label: "start" }, { status: "done", label: "done" }],
  in_progress: [{ status: "done", label: "done" }, { status: "open", label: "handBack" }],
  done: [{ status: "closed", label: "close" }, { status: "open", label: "reopen" }],
  closed: [{ status: "open", label: "reopen" }],
};

export default async function StaffTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff("tickets");
  const { m, f } = await getI18n();
  const s = m.staff.request;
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
      <p className="mb-3 text-sm"><Link href={`/staff/requests?kind=${t.kind}`} className="link">{s.breadcrumb}</Link> / #{t.number}</p>
      <StaffTitle title={localSubject(t.subject, m)} lead={`${m.common.ticket.kind[t.kind]} #${t.number} · ${m.common.ticket.department[t.department]} · ${f.dateTime(t.createdAt)}`}>
        <div className="flex items-center gap-2">
          {t.urgent ? <Badge tone="bad">{s.urgent}</Badge> : null}
          <TicketBadge status={t.status} labels={m.common.status.ticket} />
        </div>
      </StaffTitle>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Panel title={s.conversation}>
            <ol className="space-y-4">
              <li className="bg-travertine p-4">
                <p className="text-sm text-muted">{full ? t.contactName : t.contactName.split(" ")[0]} · {f.dateTime(t.createdAt)}</p>
                <p className="mt-1 whitespace-pre-wrap">{localBody(t.body, m)}</p>
              </li>
              {messages.map((msg) => (
                <li key={msg.id} className={msg.internal ? "border border-dashed border-warn bg-warn/5 p-4" : msg.fromStaff ? "border-l-2 border-rosso bg-white p-4" : "bg-travertine p-4"}>
                  <p className="text-sm text-muted">{msg.authorName} · {msg.internal ? s.internalNote : msg.fromStaff ? s.replyToGuest : s.guest} · {f.dateTime(msg.createdAt)}</p>
                  <p className="mt-1 whitespace-pre-wrap">{msg.body}</p>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel title={s.respond}>
            <ActionForm action={updateTicket} resetOnSuccess className="grid gap-3">
              <input type="hidden" name="ticket" value={t.id} />
              <textarea name="body" className="field min-h-28" required maxLength={4000} aria-label={s.message} />
              <div className="flex flex-wrap gap-2">
                {replyReachesGuest ? <SubmitButton name="intent" value="reply" className="btn btn-primary btn-sm" pendingLabel={s.sending}>{t.userId ? s.replyButton : s.replyByEmail}</SubmitButton> : null}
                <SubmitButton name="intent" value="note" className="btn btn-outline btn-sm">{s.addNote}</SubmitButton>
              </div>
              <p className="text-sm text-muted">{replyReachesGuest ? s.hintReplies : s.hintStaff}</p>
            </ActionForm>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title={s.progress}>
            <div className="flex flex-wrap gap-2">
              {STEPS[t.status].map((step, i) => (
                <ActionForm key={step.status} action={updateTicket}>
                  <input type="hidden" name="ticket" value={t.id} />
                  <input type="hidden" name="intent" value="status" />
                  <input type="hidden" name="status" value={step.status} />
                  <SubmitButton className={i === 0 ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm"}>{s.steps[step.label]}</SubmitButton>
                </ActionForm>
              ))}
            </div>
            <p className="mt-3 text-sm text-muted">{row.assignee ? fmt(s.takenBy, { name: row.assignee }) : s.notTaken}</p>
          </Panel>
          <Panel title={s.details}>
            <dl className="divide-y divide-stone">
              {row.unitName ? <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{s.room}</dt><dd>{row.unitName}</dd></div> : null}
              <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{s.from}</dt><dd>{full ? t.contactName : t.contactName.split(" ")[0]}</dd></div>
              {full && t.contactEmail ? <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{s.email}</dt><dd><a className="link break-all" href={`mailto:${t.contactEmail}`}>{t.contactEmail}</a></dd></div> : null}
              {full && row.bookingRef ? <div className="flex justify-between gap-4 py-2"><dt className="text-muted">{s.booking}</dt><dd><Link className="link" href={`/staff/reservations/${row.bookingRef}`}>{row.bookingRef}</Link></dd></div> : null}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
