import { and, gt, inArray, lte } from "drizzle-orm";
import { reportIssue, updateHousekeeping } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { HousekeepingBadge, HOUSEKEEPING_LABELS } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { bookings, HOUSEKEEPING_STATUSES, units } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { addDays, formatDate, formatDateTime, todayInRome } from "@/lib/dates";

export const metadata = { title: "Housekeeping" };

export default async function HousekeepingPage() {
  await requireStaff("housekeeping");
  const today = todayInRome();
  const tomorrow = addDays(today, 1);
  const [all, active] = await Promise.all([
    db.select().from(units).orderBy(units.name),
    // Only what housekeeping needs: which apartment, which dates, how many people. No names, contacts or money.
    db
      .select({ unitId: bookings.unitId, checkIn: bookings.checkIn, checkOut: bookings.checkOut, guests: bookings.adults, children: bookings.children, status: bookings.status })
      .from(bookings)
      .where(and(inArray(bookings.status, ["confirmed", "checked_in", "checked_out"]), lte(bookings.checkIn, tomorrow), gt(bookings.checkOut, addDays(today, -1)))),
  ]);

  return (
    <>
      <StaffTitle title="Housekeeping" lead={`${formatDate(today, "weekday")}. Update each apartment as you go.`} />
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
                <HousekeepingBadge status={u.housekeeping} />
              </div>
              <ul className="mt-3 space-y-1">
                {leaving ? <li><strong className="font-semibold">Departure today</strong>{leaving.status === "checked_out" ? " · guests have left" : " · guests still in"}</li> : null}
                {arriving ? <li><strong className="font-semibold">Arrival today</strong> · {arriving.guests + arriving.children} guests{arriving.status === "checked_in" ? " · already arrived" : ""}</li> : null}
                {staying ? <li>Occupied until {formatDate(staying.checkOut, "short")} · {staying.guests + staying.children} guests</li> : null}
                {arrivingTomorrow ? <li className="text-muted">Arrival tomorrow · {arrivingTomorrow.guests + arrivingTomorrow.children} guests</li> : null}
                {!leaving && !arriving && !staying && !arrivingTomorrow ? <li className="text-muted">No movement today or tomorrow</li> : null}
              </ul>
              {u.housekeepingNote ? <p className="mt-3 border-l-2 border-warn bg-warn/5 px-3 py-2 text-sm">{u.housekeepingNote}</p> : null}
              {u.housekeepingAt ? <p className="mt-2 text-sm text-muted">Last update {formatDateTime(u.housekeepingAt)}{u.housekeepingBy ? ` by ${u.housekeepingBy}` : ""}</p> : null}

              <ActionForm action={updateHousekeeping} className="mt-4 grid gap-3 border-t border-stone pt-4">
                <input type="hidden" name="unit" value={u.id} />
                <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                  <div>
                    <label className="label" htmlFor={`hk-${u.id}`}>Status</label>
                    <select id={`hk-${u.id}`} name="status" className="field" defaultValue={u.housekeeping}>
                      {HOUSEKEEPING_STATUSES.map((s) => <option key={s} value={s}>{HOUSEKEEPING_LABELS[s]}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor={`hkn-${u.id}`}>Note for the team (optional)</label>
                    <input id={`hkn-${u.id}`} name="note" className="field" maxLength={300} defaultValue={u.housekeepingNote ?? ""} />
                  </div>
                </div>
                <div><SubmitButton className="btn btn-ink btn-sm">Save</SubmitButton></div>
              </ActionForm>

              <details className="mt-4 border-t border-stone pt-3">
                <summary className="cursor-pointer text-sm underline underline-offset-4">Report something broken or missing</summary>
                <ActionForm action={reportIssue} resetOnSuccess className="mt-3 grid gap-3">
                  <input type="hidden" name="unit" value={u.id} />
                  <textarea name="details" className="field min-h-20" required maxLength={2000} aria-label="What is the problem" />
                  <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="urgent" className="size-4" /> Urgent: affects the next guest</label>
                  <div><SubmitButton className="btn btn-outline btn-sm">Send to maintenance</SubmitButton></div>
                </ActionForm>
              </details>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
