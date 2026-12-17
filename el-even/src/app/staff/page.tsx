import { and, count, desc, eq, gte, inArray, sql } from "drizzle-orm";
import Link from "next/link";
import { BookingBadge, liveStatus } from "@/components/badges";
import { Empty, Panel, Stat, StaffTitle } from "@/components/staff-ui";
import { launchBlockers } from "@/content/property";
import { unitCatalogue } from "@/content/units";
import { db } from "@/db";
import { bookings, payments, tickets, units } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { expireStaleHolds } from "@/lib/bookings";
import { formatDate, formatMoney, PROPERTY_TIME_ZONE, todayInRome } from "@/lib/dates";
import { emailConfigured } from "@/lib/email";
import { can } from "@/lib/permissions";
import { stripeConfigured } from "@/lib/settings";

export const metadata = { title: "Today" };

export default async function StaffDashboard() {
  const user = await requireStaff("dashboard");
  await expireStaleHolds();
  const today = todayInRome();
  const withUnit = () => db.select({ b: bookings, unitName: units.name }).from(bookings).innerJoin(units, eq(units.id, bookings.unitId));

  const [arrivals, departures, inHouse, pending, openTickets, complaints] = await Promise.all([
    withUnit().where(and(eq(bookings.checkIn, today), inArray(bookings.status, ["confirmed", "checked_in"]))),
    withUnit().where(and(eq(bookings.checkOut, today), inArray(bookings.status, ["checked_in", "checked_out"]))),
    db.select({ n: count() }).from(bookings).where(eq(bookings.status, "checked_in")),
    withUnit().where(eq(bookings.status, "pending")).orderBy(desc(bookings.createdAt)).limit(10),
    db.select({ n: count() }).from(tickets).where(eq(tickets.status, "open")),
    db.select({ n: count() }).from(tickets).where(and(eq(tickets.kind, "complaint"), inArray(tickets.status, ["open", "in_progress"]))),
  ]);

  let revenue: number | null = null;
  if (can(user.role, "revenue")) {
    const monthStart = Date.parse(`${today.slice(0, 7)}-01T00:00:00+01:00`);
    const [row] = await db
      .select({ total: sql<number>`coalesce(sum(${payments.amountCents}), 0)::int` })
      .from(payments)
      .where(and(eq(payments.status, "succeeded"), gte(payments.createdAt, monthStart)));
    revenue = Number(row.total);
  }

  const list = (rows: { b: typeof bookings.$inferSelect; unitName: string }[], empty: string) =>
    rows.length ? (
      <ul className="divide-y divide-stone">
        {rows.map(({ b, unitName }) => (
          <li key={b.id}>
            <Link href={`/staff/reservations/${b.ref}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-travertine">
              <span><strong className="font-semibold">{b.guestName}</strong> · {unitName} · {b.adults + b.children} guests</span>
              <BookingBadge status={liveStatus(b)} />
            </Link>
          </li>
        ))}
      </ul>
    ) : (
      <Empty>{empty}</Empty>
    );

  const placeholders = unitCatalogue.filter((u) => !u.verified).length;
  return (
    <>
      <StaffTitle title="Today" lead={`${formatDate(today, "weekday")} · ${PROPERTY_TIME_ZONE.replace("_", " ")} time`}>
        <Link href="/staff/reservations/new" className="btn btn-primary btn-sm">New reservation</Link>
      </StaffTitle>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Arrivals today" value={arrivals.length} />
        <Stat label="Departures today" value={departures.length} />
        <Stat label="In house" value={inHouse[0].n} />
        <Stat label="Open requests" value={openTickets[0].n} hint={complaints[0].n ? `${complaints[0].n} complaint${complaints[0].n === 1 ? "" : "s"} unresolved` : undefined} />
      </div>
      {revenue !== null ? (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Received this month" value={formatMoney(revenue)} hint="Payments less refunds" />
        </div>
      ) : null}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Panel title="Arriving today">{list(arrivals, "No arrivals today.")}</Panel>
        <Panel title="Leaving today">{list(departures, "No departures today.")}</Panel>
        <Panel title="Waiting for payment or confirmation" className="lg:col-span-2" action={<Link className="link text-sm" href="/staff/reservations?status=pending">All</Link>}>
          {pending.length ? (
            <ul className="divide-y divide-stone">
              {pending.map(({ b, unitName }) => (
                <li key={b.id}>
                  <Link href={`/staff/reservations/${b.ref}`} className="flex flex-wrap items-center justify-between gap-3 py-3 hover:bg-travertine">
                    <span><strong className="font-semibold">{b.guestName}</strong> · {unitName} · {formatDate(b.checkIn, "short")} to {formatDate(b.checkOut, "short")}</span>
                    <span className="text-muted">{formatMoney(b.totalCents)} · {b.ref}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nothing waiting.</Empty>
          )}
        </Panel>
      </div>

      {user.role === "owner" ? (
        <Panel title="Before the site goes live" className="mt-8">
          <ul className="mb-4 flex flex-wrap gap-2 text-sm">
            <li className={`border px-2 py-1 ${stripeConfigured() ? "border-ok/40 text-ok" : "border-rosso/40 text-rosso-deep"}`}>Online payments: {stripeConfigured() ? "connected" : "not connected"}</li>
            <li className={`border px-2 py-1 ${emailConfigured() ? "border-ok/40 text-ok" : "border-rosso/40 text-rosso-deep"}`}>Email delivery: {emailConfigured() ? "connected" : "not connected"}</li>
            <li className={`border px-2 py-1 ${placeholders ? "border-rosso/40 text-rosso-deep" : "border-ok/40 text-ok"}`}>{placeholders ? `${placeholders} placeholder apartments in the catalogue` : "All apartments verified"}</li>
          </ul>
          <dl className="divide-y divide-stone">
            {launchBlockers.map((b) => (
              <div key={b.area} className="grid gap-1 py-3 sm:grid-cols-[9rem_1fr]">
                <dt className="font-semibold">{b.area}</dt>
                <dd className="text-muted">{b.needed}</dd>
              </div>
            ))}
          </dl>
        </Panel>
      ) : null}
    </>
  );
}
