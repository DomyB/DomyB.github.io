import { gte } from "drizzle-orm";
import { addBlock, removeBlock, updateUnit } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { findUnit } from "@/content/units";
import { db } from "@/db";
import { blocks, units } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { formatDate, todayInRome } from "@/lib/dates";

export const metadata = { title: "Apartments & rates" };

export default async function UnitsPage() {
  await requireStaff("units");
  const today = todayInRome();
  const [all, closed] = await Promise.all([db.select().from(units).orderBy(units.name), db.select().from(blocks).where(gte(blocks.endDate, today)).orderBy(blocks.startDate)]);

  return (
    <>
      <StaffTitle title="Apartments & rates" lead="Set the nightly rate and open or close each apartment for online booking. Names, descriptions and photographs are edited in the site's catalogue file." />
      <div className="grid gap-5">
        {all.map((u) => {
          const content = findUnit(u.id);
          const mine = closed.filter((b) => b.unitId === u.id);
          return (
            <Panel key={u.id}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="display text-3xl">{u.name}</h2>
                {content && !content.verified ? <Badge tone="wait">Placeholder, not a real apartment</Badge> : null}
                {!content ? <Badge tone="bad">Not in the catalogue</Badge> : null}
                <Badge tone={u.bookable && u.nightlyRateCents ? "good" : "muted"}>{u.bookable && u.nightlyRateCents ? "Open for booking" : "Closed for booking"}</Badge>
              </div>
              <div className="mt-5 grid gap-8 lg:grid-cols-2">
                <ActionForm action={updateUnit} className="grid gap-3">
                  <input type="hidden" name="unit" value={u.id} />
                  <div className="grid grid-cols-3 gap-3">
                    <div><label className="label" htmlFor={`rate-${u.id}`}>Per night (€)</label><input id={`rate-${u.id}`} name="rate" className="field" inputMode="decimal" defaultValue={u.nightlyRateCents ? (u.nightlyRateCents / 100).toString() : ""} /></div>
                    <div><label className="label" htmlFor={`min-${u.id}`}>Min. nights</label><input id={`min-${u.id}`} name="minNights" type="number" min={1} max={30} className="field" defaultValue={u.minNights} required /></div>
                    <div><label className="label" htmlFor={`max-${u.id}`}>Max. guests</label><input id={`max-${u.id}`} name="maxGuests" type="number" min={1} max={20} className="field" defaultValue={u.maxGuests} required /></div>
                  </div>
                  <label className="flex items-center gap-2"><input type="checkbox" name="bookable" defaultChecked={u.bookable} className="size-4" /> Open for online booking</label>
                  <div><SubmitButton className="btn btn-ink btn-sm">Save</SubmitButton></div>
                </ActionForm>

                <div>
                  <h3 className="eyebrow text-muted">Closed dates</h3>
                  {mine.length ? (
                    <ul className="mt-2 divide-y divide-stone border-y border-stone">
                      {mine.map((b) => (
                        <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                          <span>{formatDate(b.startDate, "short")} until {formatDate(b.endDate)}{b.reason ? ` · ${b.reason}` : ""}</span>
                          <ActionForm action={removeBlock}>
                            <input type="hidden" name="block" value={b.id} />
                            <SubmitButton className="text-sm underline underline-offset-4">Reopen</SubmitButton>
                          </ActionForm>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-muted">None.</p>
                  )}
                  <ActionForm action={addBlock} resetOnSuccess className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1.2fr_auto] sm:items-end">
                    <input type="hidden" name="unit" value={u.id} />
                    <div><label className="label" htmlFor={`bs-${u.id}`}>First closed night</label><input id={`bs-${u.id}`} name="start" type="date" className="field" min={today} required /></div>
                    <div><label className="label" htmlFor={`be-${u.id}`}>Reopens on</label><input id={`be-${u.id}`} name="end" type="date" className="field" min={today} required /></div>
                    <div><label className="label" htmlFor={`br-${u.id}`}>Reason</label><input id={`br-${u.id}`} name="reason" className="field" maxLength={200} /></div>
                    <SubmitButton className="btn btn-outline btn-sm">Close</SubmitButton>
                  </ActionForm>
                </div>
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
