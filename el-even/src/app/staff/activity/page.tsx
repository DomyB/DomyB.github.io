import { desc } from "drizzle-orm";
import { Empty, Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { audit, outbox } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { formatDateTime } from "@/lib/dates";

export const metadata = { title: "Activity log" };

export default async function ActivityPage() {
  await requireStaff("audit");
  const [rows, emails] = await Promise.all([db.select().from(audit).orderBy(desc(audit.createdAt)).limit(200), db.select().from(outbox).orderBy(desc(outbox.createdAt)).limit(30)]);
  return (
    <>
      <StaffTitle title="Activity log" lead="Who changed what: bookings, payments, rates, team and settings. The latest 200 entries." />
      <Panel>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead><tr className="border-b border-ink">{["When", "Who", "Action", "On", "Detail"].map((h) => <th key={h} scope="col" className="eyebrow py-2 pr-4 text-muted">{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-stone">
                    <td className="py-2 pr-4 whitespace-nowrap">{formatDateTime(r.createdAt)}</td>
                    <td className="py-2 pr-4">{r.actorName}</td>
                    <td className="py-2 pr-4 font-mono">{r.action}</td>
                    <td className="py-2 pr-4">{r.entity}{r.entityId ? ` ${r.entityId}` : ""}</td>
                    <td className="py-2 text-muted">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No activity yet.</Empty>
        )}
      </Panel>
      <Panel title="Emails (latest 30)" className="mt-6">
        {emails.length ? (
          <ul className="divide-y divide-stone text-sm">
            {emails.map((e) => (
              <li key={e.id} className="flex flex-wrap justify-between gap-3 py-2">
                <span>{e.subject} <span className="text-muted">→ {e.toEmail}</span></span>
                <span className={e.status === "sent" ? "text-ok" : "text-rosso-deep"}>{e.status === "not_configured" ? "stored, not sent" : e.status} · {formatDateTime(e.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No emails yet.</Empty>
        )}
      </Panel>
    </>
  );
}
