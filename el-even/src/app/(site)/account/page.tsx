import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { changePassword, logout, updateProfile } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ChoosePassword } from "@/components/choose-password";
import { BookingBadge, liveStatus, TicketBadge } from "@/components/badges";
import { db } from "@/db";
import { bookings, tickets, units, users } from "@/db/schema";
import { requireGuest } from "@/lib/auth";
import { formatDate, formatMoney, todayInRome } from "@/lib/dates";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { KIND_LABELS } from "@/lib/tickets";

export const metadata: Metadata = { title: "My stay", robots: { index: false } };

const GUEST_TICKET_LABELS = { open: "Received", in_progress: "In progress", done: "Done", closed: "Closed" } as const;

export default async function AccountPage() {
  const user = await requireGuest("/account");
  const [account] = await db.select({ passwordSet: users.passwordSet }).from(users).where(eq(users.id, user.id)).limit(1);
  const hasPassword = account?.passwordSet ?? true;
  const today = todayInRome();
  const [mine, requests] = await Promise.all([
    db
      .select({ booking: bookings, unitName: units.name })
      .from(bookings)
      .innerJoin(units, eq(units.id, bookings.unitId))
      .where(eq(bookings.userId, user.id))
      .orderBy(desc(bookings.checkIn)),
    db.select().from(tickets).where(eq(tickets.userId, user.id)).orderBy(desc(tickets.updatedAt)).limit(20),
  ]);
  const isCurrent = (b: (typeof mine)[number]["booking"]) => b.checkOut >= today && ["pending", "confirmed", "checked_in"].includes(liveStatus(b));
  const upcoming = mine.filter((m) => isCurrent(m.booking)).reverse();
  const past = mine.filter((m) => !isCurrent(m.booking));

  const row = ({ booking: b, unitName }: (typeof mine)[number]) => (
    <li key={b.id}>
      <Link href={`/account/bookings/${b.ref}`} className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-travertine sm:px-4">
        <div>
          <p className="display text-2xl">{unitName}</p>
          <p className="text-muted">
            {formatDate(b.checkIn, "short")} to {formatDate(b.checkOut)} · {b.ref}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span>{formatMoney(b.totalCents)}</span>
          <BookingBadge status={liveStatus(b)} />
        </div>
      </Link>
    </li>
  );

  return (
    <div className="shell py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brass">My stay</p>
          <h1 className="display mt-3 text-4xl sm:text-6xl">Welcome, {user.name.split(" ")[0]}</h1>
        </div>
        <form action={logout}>
          <button className="btn btn-outline btn-sm">Sign out</button>
        </form>
      </div>

      <section className="mt-12" aria-labelledby="upcoming">
        <h2 id="upcoming" className="display text-3xl">Current and upcoming</h2>
        {upcoming.length ? (
          <ul className="mt-4 divide-y divide-stone border-y border-stone">{upcoming.map(row)}</ul>
        ) : (
          <div className="mt-4 bg-travertine p-8">
            <p className="text-lg">You have no upcoming stay.</p>
            <Link href="/book" className="btn btn-primary mt-5">Book a stay</Link>
          </div>
        )}
      </section>

      {requests.length ? (
        <section className="mt-14" aria-labelledby="requests">
          <h2 id="requests" className="display text-3xl">Your requests and messages</h2>
          <ul className="mt-4 divide-y divide-stone border-y border-stone">
            {requests.map((t) => (
              <li key={t.id}>
                <Link href={`/account/requests/${t.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-travertine sm:px-4">
                  <span>
                    <span className="text-muted">#{t.number} · {KIND_LABELS[t.kind]} · </span>
                    {t.subject}
                  </span>
                  <TicketBadge status={t.status} labels={GUEST_TICKET_LABELS} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {past.length ? (
        <section className="mt-14" aria-labelledby="past">
          <h2 id="past" className="display text-3xl">Past and cancelled</h2>
          <ul className="mt-4 divide-y divide-stone border-y border-stone">{past.map(row)}</ul>
        </section>
      ) : null}

      <section className="mt-16 grid gap-12 lg:grid-cols-2" aria-label="Account settings">
        <div>
          <h2 className="display text-3xl">Your details</h2>
          <ActionForm action={updateProfile} className="mt-5 grid gap-4">
            <div>
              <label className="label" htmlFor="p-name">Full name</label>
              <input id="p-name" name="name" className="field" defaultValue={user.name} required autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="p-email">Email</label>
              <input id="p-email" className="field bg-travertine" value={user.email} readOnly aria-describedby="p-email-hint" />
              <p id="p-email-hint" className="mt-1 text-sm text-muted">To change your email, contact the team.</p>
            </div>
            <div>
              <label className="label" htmlFor="p-phone">Telephone</label>
              <input id="p-phone" name="phone" type="tel" className="field" defaultValue={user.phone ?? ""} autoComplete="tel" />
            </div>
            <div><SubmitButton className="btn btn-ink">Save</SubmitButton></div>
          </ActionForm>
        </div>
        <div>
          <h2 className="display text-3xl">Password</h2>
          {hasPassword ? (
            <ActionForm action={changePassword} resetOnSuccess className="mt-5 grid gap-4">
              <div>
                <label className="label" htmlFor="pw-current">Current password</label>
                <input id="pw-current" name="current" type="password" className="field" required autoComplete="current-password" />
              </div>
              <div>
                <label className="label" htmlFor="pw-new">New password</label>
                <input id="pw-new" name="password" type="password" className="field" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
              </div>
              <div><SubmitButton className="btn btn-ink">Change password</SubmitButton></div>
            </ActionForm>
          ) : (
            <ChoosePassword />
          )}
        </div>
      </section>
    </div>
  );
}
