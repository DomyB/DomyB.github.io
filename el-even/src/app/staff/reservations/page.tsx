import { and, desc, eq, gte, ilike, or } from "drizzle-orm";
import Link from "next/link";
import { BookingBadge, BOOKING_STATUS_LABELS, liveStatus } from "@/components/badges";
import { Empty, Panel, StaffTitle } from "@/components/staff-ui";
import { db } from "@/db";
import { bookings, BOOKING_STATUSES, units, type BookingStatus } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { expireStaleHolds } from "@/lib/bookings";
import { formatDate, formatMoney, todayInRome } from "@/lib/dates";

export const metadata = { title: "Reservations" };

export default async function ReservationsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; when?: string }> }) {
  await requireStaff("reservations");
  await expireStaleHolds();
  const sp = await searchParams;
  const status = BOOKING_STATUSES.includes(sp.status as BookingStatus) ? (sp.status as BookingStatus) : null;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const when = sp.when === "all" ? "all" : "upcoming";
  const pattern = `%${q.replace(/[%_]/g, "")}%`;

  const rows = await db
    .select({ b: bookings, unitName: units.name })
    .from(bookings)
    .innerJoin(units, eq(units.id, bookings.unitId))
    .where(
      and(
        status ? eq(bookings.status, status) : undefined,
        q ? or(ilike(bookings.guestName, pattern), ilike(bookings.guestEmail, pattern), ilike(bookings.ref, pattern)) : undefined,
        when === "upcoming" && !q ? gte(bookings.checkOut, todayInRome()) : undefined,
      ),
    )
    .orderBy(when === "upcoming" && !q ? bookings.checkIn : desc(bookings.checkIn))
    .limit(200);

  return (
    <>
      <StaffTitle title="Reservations" lead="Every booking from the website and the ones the team enters.">
        <Link href="/staff/reservations/new" className="btn btn-primary btn-sm">New reservation</Link>
      </StaffTitle>
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end" role="search">
        <div>
          <label className="label" htmlFor="q">Search name, email or reference</label>
          <input id="q" name="q" className="field" defaultValue={q} />
        </div>
        <div>
          <label className="label" htmlFor="status">Status</label>
          <select id="status" name="status" className="field" defaultValue={status ?? ""}>
            <option value="">All</option>
            {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{BOOKING_STATUS_LABELS[s]}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="when">Period</label>
          <select id="when" name="when" className="field" defaultValue={when}>
            <option value="upcoming">Current and upcoming</option>
            <option value="all">All dates</option>
          </select>
        </div>
        <button className="btn btn-ink">Filter</button>
      </form>
      <Panel>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[46rem] text-left">
              <thead>
                <tr className="border-b border-ink">
                  {["Guest", "Apartment", "Stay", "Total", "Status", "Ref"].map((h) => <th key={h} scope="col" className="eyebrow py-2 pr-4 text-muted">{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ b, unitName }) => (
                  <tr key={b.id} className="border-b border-stone hover:bg-travertine">
                    <th scope="row" className="py-3 pr-4 font-semibold"><Link href={`/staff/reservations/${b.ref}`} className="link">{b.guestName}</Link></th>
                    <td className="py-3 pr-4">{unitName}</td>
                    <td className="py-3 pr-4 whitespace-nowrap">{formatDate(b.checkIn, "short")} to {formatDate(b.checkOut, "short")} · {b.nights}n</td>
                    <td className="py-3 pr-4">{formatMoney(b.totalCents)}</td>
                    <td className="py-3 pr-4"><BookingBadge status={liveStatus(b)} /></td>
                    <td className="py-3 font-mono text-sm">{b.ref}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No reservations match.</Empty>
        )}
      </Panel>
    </>
  );
}
