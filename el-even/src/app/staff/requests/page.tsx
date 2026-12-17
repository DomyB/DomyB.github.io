import { and, desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { Badge, TicketBadge } from "@/components/badges";
import { Empty, Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { tickets, units, type TicketKind } from "@/db/schema";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { visibleDepartments } from "@/lib/permissions";
import { localBody, localSubject } from "@/i18n/stored";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.requests.metaTitle };
}

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ kind?: string; show?: string }> }) {
  const user = await requireStaff("tickets");
  const { m, f } = await getI18n();
  const t = m.staff.requests;
  const sp = await searchParams;
  const full = user.role === "owner" || user.role === "manager";
  const tabs: { kind: TicketKind; label: string }[] = full
    ? [{ kind: "service", label: t.tabs.guestRequests }, { kind: "complaint", label: t.tabs.complaints }, { kind: "enquiry", label: t.tabs.enquiries }]
    : [{ kind: "service", label: t.tabs.requests }];
  const kind = tabs.find((tab) => tab.kind === sp.kind)?.kind ?? "service";
  // "housekeeping and maintenance", joined the way the reader's language joins a list.
  const queues = new Intl.ListFormat(f.tag, { type: "conjunction" }).format(visibleDepartments(user.role).map((d) => t.queueNames[d]));
  const showAll = sp.show === "all";

  const rows = await db
    .select({ ticket: tickets, unitName: units.name })
    .from(tickets)
    .leftJoin(units, eq(units.id, tickets.unitId))
    .where(and(eq(tickets.kind, kind), inArray(tickets.department, visibleDepartments(user.role)), showAll ? undefined : inArray(tickets.status, ["open", "in_progress"])))
    .orderBy(desc(tickets.urgent), tickets.status, desc(tickets.updatedAt))
    .limit(200);

  return (
    <>
      <StaffTitle title={full ? t.titleFull : t.title} lead={full ? t.leadFull : fmt(t.leadQueue, { list: queues })} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label={t.queues}>
          {tabs.map((tab) => (
            <Link key={tab.kind} href={`/staff/requests?kind=${tab.kind}`} role="tab" aria-selected={tab.kind === kind} className="border border-stone bg-paper px-4 py-2 text-sm aria-selected:border-ink aria-selected:bg-ink aria-selected:text-white">
              {tab.label}
            </Link>
          ))}
        </div>
        <Link className="link text-sm" href={`/staff/requests?kind=${kind}${showAll ? "" : "&show=all"}`}>{showAll ? t.showOpen : t.includeDone}</Link>
      </div>
      <Panel>
        {rows.length ? (
          <ul className="divide-y divide-stone">
            {rows.map(({ ticket, unitName }) => (
              <li key={ticket.id}>
                <Link href={`/staff/requests/${ticket.id}`} className="grid gap-2 py-4 hover:bg-travertine sm:grid-cols-[1fr_auto] sm:items-center">
                  <span>
                    <span className="flex flex-wrap items-center gap-2">
                      <strong className="font-semibold">#{ticket.number} · {localSubject(ticket.subject, m)}</strong>
                      {ticket.urgent ? <Badge tone="bad">{t.urgent}</Badge> : null}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {unitName ? `${unitName} · ` : ""}{full ? ticket.contactName : ticket.contactName.split(" ")[0]} · {m.common.ticket.department[ticket.department]} · {f.dateTime(ticket.createdAt)}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm">{localBody(ticket.body, m)}</span>
                  </span>
                  <TicketBadge status={ticket.status} labels={m.common.status.ticket} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{showAll ? t.emptyAll : t.empty}</Empty>
        )}
      </Panel>
    </>
  );
}
