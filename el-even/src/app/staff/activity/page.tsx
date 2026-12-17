import { desc } from "drizzle-orm";
import { Empty, Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { audit, outbox } from "@/db/schema";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.activity.metaTitle };
}

export default async function ActivityPage() {
  await requireStaff("audit");
  const { m, f } = await getI18n();
  const t = m.staff.activity;
  // The log stores codes; an action or entity added since the labels were written shows as its code.
  const actions: Record<string, string | undefined> = t.actions;
  const entities: Record<string, string | undefined> = t.entities;
  const [rows, emails] = await Promise.all([db.select().from(audit).orderBy(desc(audit.createdAt)).limit(200), db.select().from(outbox).orderBy(desc(outbox.createdAt)).limit(30)]);
  return (
    <>
      <StaffTitle title={t.title} lead={t.lead} />
      <Panel>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead><tr className="border-b border-ink">{(["when", "who", "action", "on", "detail"] as const).map((h) => <th key={h} scope="col" className="eyebrow py-2 pr-4 text-muted">{t.columns[h]}</th>)}</tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-stone">
                    <td className="py-2 pr-4 whitespace-nowrap">{f.dateTime(r.createdAt)}</td>
                    <td className="py-2 pr-4">{r.actorName}</td>
                    {actions[r.action] ? <td className="py-2 pr-4" title={r.action}>{actions[r.action]}</td> : <td className="py-2 pr-4 font-mono">{r.action}</td>}
                    <td className="py-2 pr-4">{entities[r.entity] ?? r.entity}{r.entityId ? ` ${r.entityId}` : ""}</td>
                    <td className="py-2 text-muted">{r.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>{t.empty}</Empty>
        )}
      </Panel>
      <Panel title={t.emailsTitle} className="mt-6">
        {emails.length ? (
          <ul className="divide-y divide-stone text-sm">
            {emails.map((e) => (
              <li key={e.id} className="flex flex-wrap justify-between gap-3 py-2">
                <span>{e.subject} <span className="text-muted">→ {e.toEmail}</span></span>
                <span className={e.status === "sent" ? "text-ok" : "text-rosso-deep"}>{t.emailStatus[e.status]} · {f.dateTime(e.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{t.noEmails}</Empty>
        )}
      </Panel>
    </>
  );
}
