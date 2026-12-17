import { and, asc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { replyToTicket } from "@/actions/guest";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { TicketBadge } from "@/components/badges";
import { db } from "@/db";
import { ticketMessages, tickets } from "@/db/schema";
import { requireGuest } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { KIND_LABELS } from "@/lib/tickets";

export const metadata: Metadata = { title: "Your request", robots: { index: false } };

export default async function GuestTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireGuest(`/account/requests/${id}`);
  const [ticket] = await db.select().from(tickets).where(and(eq(tickets.id, id), eq(tickets.userId, user.id))).limit(1);
  if (!ticket) notFound();
  // Internal staff notes are never sent to the guest's browser.
  const messages = await db
    .select()
    .from(ticketMessages)
    .where(and(eq(ticketMessages.ticketId, ticket.id), eq(ticketMessages.internal, false)))
    .orderBy(asc(ticketMessages.createdAt));

  return (
    <div className="shell max-w-3xl py-12 sm:py-16">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href="/account" className="hover:underline">My stay</Link> / <span aria-current="page">#{ticket.number}</span>
      </nav>
      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-rosso">{KIND_LABELS[ticket.kind]} #{ticket.number}</p>
          <h1 className="display mt-2 text-3xl sm:text-5xl">{ticket.subject}</h1>
        </div>
        <TicketBadge status={ticket.status} labels={{ open: "Received", in_progress: "In progress", done: "Done", closed: "Closed" }} />
      </div>

      <ol className="mt-10 space-y-5">
        <li className="bg-travertine p-5">
          <p className="text-sm text-muted">You · {formatDateTime(ticket.createdAt)}</p>
          <p className="mt-2 whitespace-pre-wrap">{ticket.body}</p>
        </li>
        {messages.map((m) => (
          <li key={m.id} className={m.fromStaff ? "border-l-2 border-rosso bg-white p-5" : "bg-travertine p-5"}>
            <p className="text-sm text-muted">{m.fromStaff ? `${m.authorName.split(" ")[0]}, El-Even` : "You"} · {formatDateTime(m.createdAt)}</p>
            <p className="mt-2 whitespace-pre-wrap">{m.body}</p>
          </li>
        ))}
      </ol>

      {ticket.status !== "closed" ? (
        <ActionForm action={replyToTicket} resetOnSuccess className="mt-8 grid gap-3">
          <input type="hidden" name="ticket" value={ticket.id} />
          <label className="label" htmlFor="reply">Add a message</label>
          <textarea id="reply" name="body" className="field min-h-24" required maxLength={4000} />
          <div><SubmitButton className="btn btn-ink" pendingLabel="Sending…">Send</SubmitButton></div>
        </ActionForm>
      ) : (
        <p className="mt-8 text-muted">This conversation is closed. For anything further, send a new request from your booking.</p>
      )}
    </div>
  );
}
