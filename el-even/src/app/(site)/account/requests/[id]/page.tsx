import { and, asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { replyToTicket } from "@/actions/guest";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { TicketBadge } from "@/components/badges";
import { db } from "@/db";
import { ticketMessages, tickets } from "@/db/schema";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireGuest } from "@/lib/auth";
import { localBody as guestBody, localSubject as guestSubject } from "@/i18n/stored";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.account.request.metaTitle, robots: { index: false } };
}

export default async function GuestTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireGuest(`/account/requests/${id}`);
  const [ticket] = await db.select().from(tickets).where(and(eq(tickets.id, id), eq(tickets.userId, user.id))).limit(1);
  if (!ticket) notFound();
  const { m, f } = await getI18n();
  const t = m.account.request;
  const number = fmt(t.number, { number: ticket.number });
  // Internal staff notes are never sent to the guest's browser.
  const thread = await db
    .select()
    .from(ticketMessages)
    .where(and(eq(ticketMessages.ticketId, ticket.id), eq(ticketMessages.internal, false)))
    .orderBy(asc(ticketMessages.createdAt));

  return (
    <div className="shell max-w-3xl py-12 sm:py-16">
      <nav aria-label={m.account.breadcrumb} className="text-sm text-muted">
        <Link href="/account" className="hover:underline">{m.account.myStay}</Link> / <span aria-current="page">{number}</span>
      </nav>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-brass">{fmt(t.eyebrow, { kind: m.common.ticket.kind[ticket.kind], number: ticket.number })}</p>
          <h1 className="display mt-2 text-3xl sm:text-5xl">{guestSubject(ticket.subject, m)}</h1>
        </div>
        <TicketBadge status={ticket.status} labels={m.account.ticketStatus} />
      </div>

      <ol className="mt-10 space-y-5">
        <li className="bg-travertine p-5">
          <p className="text-sm text-muted">{t.you} · {f.dateTime(ticket.createdAt)}</p>
          <p className="mt-2 whitespace-pre-wrap">{guestBody(ticket.body, m)}</p>
        </li>
        {thread.map((message) => (
          <li key={message.id} className={message.fromStaff ? "border-l-2 border-rosso bg-white p-5" : "bg-travertine p-5"}>
            <p className="text-sm text-muted">{message.fromStaff ? fmt(t.staff, { name: message.authorName.split(" ")[0] }) : t.you} · {f.dateTime(message.createdAt)}</p>
            <p className="mt-2 whitespace-pre-wrap">{message.body}</p>
          </li>
        ))}
      </ol>

      {ticket.status !== "closed" ? (
        <ActionForm action={replyToTicket} resetOnSuccess className="mt-8 grid gap-3">
          <input type="hidden" name="ticket" value={ticket.id} />
          <label className="label" htmlFor="reply">{t.add}</label>
          <textarea id="reply" name="body" className="field min-h-24" required maxLength={4000} />
          <div><SubmitButton className="btn btn-ink" pendingLabel={t.sending}>{t.send}</SubmitButton></div>
        </ActionForm>
      ) : (
        <p className="mt-8 text-muted">{t.closed}</p>
      )}
    </div>
  );
}
