import Link from "next/link";
import { createStaffBooking } from "@/actions/staff";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { units } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { formatMoney, todayInRome } from "@/lib/dates";

export const metadata = { title: "New reservation" };

export default async function NewReservationPage() {
  await requireStaff("reservations");
  const all = await db.select().from(units);
  const bookable = all.filter((u) => u.bookable && u.nightlyRateCents);
  return (
    <>
      <StaffTitle title="New reservation" lead="For bookings taken by phone or email. It is confirmed immediately; record the payment on the next screen." />
      <Panel className="max-w-2xl">
        {bookable.length ? (
          <ActionForm action={createStaffBooking} className="grid gap-4">
            <div>
              <label className="label" htmlFor="unit">Apartment</label>
              <select id="unit" name="unit" className="field" required>
                {bookable.map((u) => <option key={u.id} value={u.id}>{u.name} · {formatMoney(u.nightlyRateCents!)} per night · up to {u.maxGuests}</option>)}
              </select>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="sm:col-span-1"><label className="label" htmlFor="in">Arrival</label><input id="in" name="in" type="date" className="field" required min={todayInRome()} /></div>
              <div className="sm:col-span-1"><label className="label" htmlFor="out">Departure</label><input id="out" name="out" type="date" className="field" required min={todayInRome()} /></div>
              <div><label className="label" htmlFor="adults">Adults</label><input id="adults" name="adults" type="number" min={1} max={20} defaultValue={2} className="field" required /></div>
              <div><label className="label" htmlFor="children">Children</label><input id="children" name="children" type="number" min={0} max={20} defaultValue={0} className="field" required /></div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label className="label" htmlFor="name">Guest name</label><input id="name" name="name" className="field" required /></div>
              <div><label className="label" htmlFor="email">Guest email</label><input id="email" name="email" type="email" className="field" required /></div>
            </div>
            <div><label className="label" htmlFor="phone">Telephone (optional)</label><input id="phone" name="phone" type="tel" className="field" /></div>
            <div><SubmitButton pendingLabel="Checking availability…">Create confirmed reservation</SubmitButton></div>
          </ActionForm>
        ) : (
          <p>No apartment is open for booking yet. An owner sets rates in <Link className="link" href="/staff/units">Apartments & rates</Link>.</p>
        )}
      </Panel>
    </>
  );
}
