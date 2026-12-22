import { and, gt, inArray, lte } from "drizzle-orm";
import { reportIssue, updateHousekeeping } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { HousekeepingBadge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { bookings, HOUSEKEEPING_STATUSES, units } from "@/db/schema";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { addDays, todayInRome } from "@/lib/dates";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.housekeeping.metaTitle };
}

export default async function HousekeepingPage() {
  await requireStaff("housekeeping");
  const { m, f } = await getI18n();
  const t = m.staff.housekeeping;
  const strong = { b: (c: string) => <strong className="font-semibold">{c}</strong> };
  const guests = (b: { guests: number; children: number }) => f.plural(b.guests + b.children, m.common.count.guests);
  const today = todayInRome();
  const tomorrow = addDays(today, 1);
  const [all, active] = await Promise.all([
    db.select().from(units).orderBy(units.name),
    // Only what housekeeping needs: which room, which dates, how many people. No names, contacts or money.
    db
      .select({ unitId: bookings.unitId, checkIn: bookings.checkIn, checkOut: bookings.checkOut, guests: bookings.adults, children: bookings.children, status: bookings.status })
      .from(bookings)
      .where(and(inArray(bookings.status, ["confirmed", "checked_in", "checked_out"]), lte(bookings.checkIn, tomorrow), gt(bookings.checkOut, addDays(today, -1)))),
  ]);

  return (
    <>
      <StaffTitle title={t.title} lead={fmt(t.lead, { date: f.date(today, "weekday") })} />
      <div className="grid gap-5 lg:grid-cols-2">
        {all.map((u) => {
          const mine = active.filter((b) => b.unitId === u.id);
          const leaving = mine.find((b) => b.checkOut === today);
          const arriving = mine.find((b) => b.checkIn === today && b.status !== "checked_out");
          const arrivingTomorrow = mine.find((b) => b.checkIn === tomorrow);
          const staying = mine.find((b) => b.checkIn < today && b.checkOut > today && b.status === "checked_in");
          return (
            <Panel key={u.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="display text-3xl">{u.name}</h2>
                <HousekeepingBadge status={u.housekeeping} labels={m.common.status.housekeeping} />
              </div>
              <ul className="mt-3 space-y-1">
                {leaving ? <li>{rich(leaving.status === "checked_out" ? t.leavingLeft : t.leavingStillIn, strong)}</li> : null}
                {arriving ? <li>{rich(fmt(arriving.status === "checked_in" ? t.arrivingArrived : t.arriving, { guests: guests(arriving) }), strong)}</li> : null}
                {staying ? <li>{fmt(t.staying, { date: f.date(staying.checkOut, "short"), guests: guests(staying) })}</li> : null}
                {arrivingTomorrow ? <li className="text-muted">{fmt(t.arrivingTomorrow, { guests: guests(arrivingTomorrow) })}</li> : null}
                {!leaving && !arriving && !staying && !arrivingTomorrow ? <li className="text-muted">{t.noMovement}</li> : null}
              </ul>
              {u.housekeepingNote ? <p className="mt-3 border-l-2 border-warn bg-warn/5 px-3 py-2 text-sm">{u.housekeepingNote}</p> : null}
              {u.housekeepingAt ? <p className="mt-2 text-sm text-muted">{u.housekeepingBy ? fmt(t.lastUpdateBy, { when: f.dateTime(u.housekeepingAt), name: u.housekeepingBy }) : fmt(t.lastUpdate, { when: f.dateTime(u.housekeepingAt) })}</p> : null}

              <ActionForm action={updateHousekeeping} className="mt-4 grid gap-3 border-t border-stone pt-4">
                <input type="hidden" name="unit" value={u.id} />
                <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                  <div>
                    <label className="label" htmlFor={`hk-${u.id}`}>{t.status}</label>
                    <select id={`hk-${u.id}`} name="status" className="field" defaultValue={u.housekeeping}>
                      {HOUSEKEEPING_STATUSES.map((s) => <option key={s} value={s}>{m.common.status.housekeeping[s]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor={`hkn-${u.id}`}>{t.note}</label>
                    <input id={`hkn-${u.id}`} name="note" className="field" maxLength={300} defaultValue={u.housekeepingNote ?? ""} />
                  </div>
                </div>
                <div><SubmitButton className="btn btn-ink btn-sm">{t.save}</SubmitButton></div>
              </ActionForm>

              <details className="mt-4 border-t border-stone pt-3">
                <summary className="cursor-pointer text-sm underline underline-offset-4">{t.reportTitle}</summary>
                <ActionForm action={reportIssue} resetOnSuccess className="mt-3 grid gap-3">
                  <input type="hidden" name="unit" value={u.id} />
                  <textarea name="details" className="field min-h-20" required maxLength={2000} aria-label={t.problem} />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="urgent" className="size-4" /> {t.urgent}</label>
                  <div><SubmitButton className="btn btn-outline btn-sm">{t.send}</SubmitButton></div>
                </ActionForm>
              </details>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
