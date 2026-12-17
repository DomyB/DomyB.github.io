import Link from "next/link";
import { createStaffBooking } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { units } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { LOCALE_NAMES, LOCALES } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { todayInRome } from "@/lib/dates";

export async function generateMetadata() {
  const { m } = await getI18n();
  return { title: m.staff.newReservation.metaTitle };
}

export default async function NewReservationPage() {
  await requireStaff("reservations");
  const { locale, m, f } = await getI18n();
  const t = m.staff.newReservation;
  const all = await db.select().from(units);
  const bookable = all.filter((u) => u.bookable && u.nightlyRateCents);
  return (
    <>
      <StaffTitle title={t.title} lead={t.lead} />
      <Panel className="max-w-2xl">
        {bookable.length ? (
          <ActionForm action={createStaffBooking} className="grid gap-4">
            <div>
              <label className="label" htmlFor="unit">{t.room}</label>
              <select id="unit" name="unit" className="field" required>
                {bookable.map((u) => <option key={u.id} value={u.id}>{fmt(t.roomOption, { name: u.name, rate: f.money(u.nightlyRateCents!), max: u.maxGuests })}</option>)}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-1"><label className="label" htmlFor="in">{t.arrival}</label><input id="in" name="in" type="date" className="field" required min={todayInRome()} /></div>
              <div className="sm:col-span-1"><label className="label" htmlFor="out">{t.departure}</label><input id="out" name="out" type="date" className="field" required min={todayInRome()} /></div>
              <div><label className="label" htmlFor="adults">{t.adults}</label><input id="adults" name="adults" type="number" min={1} max={20} defaultValue={2} className="field" required /></div>
              <div><label className="label" htmlFor="children">{t.children}</label><input id="children" name="children" type="number" min={0} max={20} defaultValue={0} className="field" required /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">{t.guestName}</label><input id="name" name="name" className="field" required /></div>
              <div><label className="label" htmlFor="email">{t.guestEmail}</label><input id="email" name="email" type="email" className="field" required /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="phone">{t.telephone}</label><input id="phone" name="phone" type="tel" className="field" /></div>
              <div>
                <label className="label" htmlFor="locale">{t.guestLanguage}</label>
                <select id="locale" name="locale" className="field" defaultValue={locale}>
                  {LOCALES.map((l) => <option key={l} value={l} lang={l}>{LOCALE_NAMES[l]}</option>)}
                </select>
              </div>
            </div>
            <div><SubmitButton pendingLabel={t.checking}>{t.submit}</SubmitButton></div>
          </ActionForm>
        ) : (
          <p>{rich(t.noRoom, { a: (c) => <Link className="link" href="/staff/units">{c}</Link> })}</p>
        )}
      </Panel>
    </>
  );
}
