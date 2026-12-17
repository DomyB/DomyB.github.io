import { and, desc, eq, inArray } from "drizzle-orm";
import Link from "next/link";
import { Badge, TicketBadge } from "@/components/badges";
import { Empty, Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { tickets, units, type TicketKind } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";
import { visibleDepartments } from "@/lib/permissions";
import { DEPARTMENT_LABELS, TICKET_STATUS_LABELS } from "@/lib/tickets";

export const metadata = { title: "Requests" };

export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ kind?: string; show?: string }> }) {
  const user = await requireStaff("tickets");
  const sp = await searchParams;
  const full = user.role === "owner" || user.role === "manager";
  const tabs: { kind: TicketKind; label: string }[] = full
    ? [{ kind: "service", label: "Guest requests" }, { kind: "complaint", label: "Complaints" }, { kind: "enquiry", label: "Website enquiries" }]
    : [{ kind: "service", label: "Requests" }];
  const kind = tabs.find((t) => t.kind === sp.kind)?.kind ?? "service";
  const showAll = sp.show === "all";

  const rows = await db
    .select({ t: tickets, unitName: units.name })
    .from(tickets)
    .leftJoin(units, eq(units.id, tickets.unitId))
    .where(and(eq(tickets.kind, kind), inArray(tickets.department, visibleDepartments(user.role)), showAll ? undefined : inArray(tickets.status, ["open", "in_progress"])))
    .orderBy(desc(tickets.urgent), tickets.status, desc(tickets.updatedAt))
    .limit(200);

  return (
    <>
      <StaffTitle title={full ? "Requests & complaints" : "Requests"} lead={full ? "Everything guests ask for or report, and messages from the website." : `The ${visibleDepartments(user.role).map((d) => DEPARTMENT_LABELS[d].toLowerCase()).join(" and ")} queue.`} />
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1" role="tablist" aria-label="Queues">
          {tabs.map((t) => (
            <Link key={t.kind} href={`/staff/requests?kind=${t.kind}`} role="tab" aria-selected={t.kind === kind} className="border border-stone bg-paper px-4 py-2 text-sm aria-selected:border-ink aria-selected:bg-ink aria-selected:text-white">
              {t.label}
            </Link>
          ))}
        </div>
        <Link className="link text-sm" href={`/staff/requests?kind=${kind}${showAll ? "" : "&show=all"}`}>{showAll ? "Show open only" : "Include done and closed"}</Link>
      </div>
      <Panel>
        {rows.length ? (
          <ul className="divide-y divide-stone">
            {rows.map(({ t, unitName }) => (
              <li key={t.id}>
                <Link href={`/staff/requests/${t.id}`} className="grid gap-2 py-4 hover:bg-travertine sm:grid-cols-[1fr_auto] sm:items-center">
                  <span>
                    <span className="flex flex-wrap items-center gap-2">
                      <strong className="font-semibold">#{t.number} · {t.subject}</strong>
                      {t.urgent ? <Badge tone="bad">Urgent</Badge> : null}
                    </span>
                    <span className="mt-1 block text-sm text-muted">
                      {unitName ? `${unitName} · ` : ""}{full ? t.contactName : t.contactName.split(" ")[0]} · {DEPARTMENT_LABELS[t.department]} · {formatDateTime(t.createdAt)}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm">{t.body}</span>
                  </span>
                  <TicketBadge status={t.status} labels={TICKET_STATUS_LABELS} />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{showAll ? "Nothing here yet." : "Nothing waiting. Well done."}</Empty>
        )}
      </Panel>
    </>
  );
}
