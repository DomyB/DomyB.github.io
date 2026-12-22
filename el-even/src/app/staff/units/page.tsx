import { gte } from "drizzle-orm";
import { addBlock, removeBlock, updateUnit } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Badge } from "@/components/badges";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { findUnit } from "@/content/units";
import { db } from "@/db";
import { blocks, units } from "@/db/schema";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireStaff } from "@/lib/auth";
import { todayInRome } from "@/lib/dates";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.units.metaTitle };
}

export default async function UnitsPage() {
  await requireStaff("units");
  const { m, f } = await getI18n();
  const t = m.staff.units;
  const today = todayInRome();
  const [all, closed] = await Promise.all([db.select().from(units).orderBy(units.name), db.select().from(blocks).where(gte(blocks.endDate, today)).orderBy(blocks.startDate)]);

  return (
    <>
      <StaffTitle title={t.title} lead={t.lead} />
      <div className="grid gap-5">
        {all.map((u) => {
          const content = findUnit(u.id);
          const mine = closed.filter((b) => b.unitId === u.id);
          return (
            <Panel key={u.id}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="display text-3xl">{u.name}</h2>
                {content && !content.verified ? <Badge tone="wait">{t.sample}</Badge> : null}
                {!content ? <Badge tone="bad">{t.notInCatalogue}</Badge> : null}
                <Badge tone={u.bookable && u.nightlyRateCents ? "good" : "muted"}>{u.bookable && u.nightlyRateCents ? t.open : t.closed}</Badge>
              </div>
              <div className="mt-5 grid gap-8 lg:grid-cols-2">
                <ActionForm action={updateUnit} className="grid gap-3">
                  <input type="hidden" name="unit" value={u.id} />
                  <div className="grid grid-cols-3 gap-3">
                    <div><label className="label" htmlFor={`rate-${u.id}`}>{t.perNight}</label><input id={`rate-${u.id}`} name="rate" className="field" inputMode="decimal" defaultValue={u.nightlyRateCents ? (u.nightlyRateCents / 100).toString() : ""} /></div>
                    <div><label className="label" htmlFor={`min-${u.id}`}>{t.minNights}</label><input id={`min-${u.id}`} name="minNights" type="number" min={1} max={30} className="field" defaultValue={u.minNights} required /></div>
                    <div><label className="label" htmlFor={`max-${u.id}`}>{t.maxGuests}</label><input id={`max-${u.id}`} name="maxGuests" type="number" min={1} max={20} className="field" defaultValue={u.maxGuests} required /></div>
                  </div>
                  <label className="flex items-center gap-2"><input type="checkbox" name="bookable" defaultChecked={u.bookable} className="size-4" /> {t.bookable}</label>
                  <div><SubmitButton className="btn btn-ink btn-sm">{t.save}</SubmitButton></div>
                </ActionForm>

                <div>
                  <h3 className="eyebrow text-muted">{t.closedDates}</h3>
                  {mine.length ? (
                    <ul className="mt-2 divide-y divide-stone border-y border-stone">
                      {mine.map((b) => (
                        <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                          <span>{fmt(t.closedRange, { from: f.date(b.startDate, "short"), to: f.date(b.endDate) })}{b.reason ? ` · ${b.reason}` : ""}</span>
                          <ActionForm action={removeBlock}>
                            <input type="hidden" name="block" value={b.id} />
                            <SubmitButton className="text-sm underline underline-offset-4">{t.reopen}</SubmitButton>
                          </ActionForm>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-muted">{t.none}</p>
                  )}
                  <ActionForm action={addBlock} resetOnSuccess className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_1.2fr_auto] sm:items-end">
                    <input type="hidden" name="unit" value={u.id} />
                    <div><label className="label" htmlFor={`bs-${u.id}`}>{t.firstClosed}</label><input id={`bs-${u.id}`} name="start" type="date" className="field" min={today} required /></div>
                    <div><label className="label" htmlFor={`be-${u.id}`}>{t.reopensOn}</label><input id={`be-${u.id}`} name="end" type="date" className="field" min={today} required /></div>
                    <div><label className="label" htmlFor={`br-${u.id}`}>{t.reason}</label><input id={`br-${u.id}`} name="reason" className="field" maxLength={200} /></div>
                    <SubmitButton className="btn btn-outline btn-sm">{t.close}</SubmitButton>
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
