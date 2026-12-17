import { desc, eq } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { changePassword, logout, updateProfile } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { ChoosePassword } from "@/components/choose-password";
import { BookingBadge, liveStatus, TicketBadge } from "@/components/badges";
import { db } from "@/db";
import { bookings, tickets, units, users } from "@/db/schema";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { requireGuest } from "@/lib/auth";
import { todayInRome } from "@/lib/dates";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { localSubject as guestSubject } from "@/i18n/stored";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.account.home.metaTitle, robots: { index: false } };
}

export default async function AccountPage() {
  const user = await requireGuest("/account");
  const { m, f } = await getI18n();
  const t = m.account.home;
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
  const upcoming = mine.filter((row) => isCurrent(row.booking)).reverse();
  const past = mine.filter((row) => !isCurrent(row.booking));

  const row = ({ booking: b, unitName }: (typeof mine)[number]) => (
    <li key={b.id}>
      <Link href={`/account/bookings/${b.ref}`} className="flex flex-wrap items-center justify-between gap-4 py-5 hover:bg-travertine sm:px-4">
        <div>
          <p className="display text-2xl">{unitName}</p>
          <p className="text-muted">
            {fmt(t.bookingLine, { from: f.date(b.checkIn, "short"), to: f.date(b.checkOut), ref: b.ref })}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span>{f.money(b.totalCents)}</span>
          <BookingBadge status={liveStatus(b)} labels={m.common.status.booking} />
        </div>
      </Link>
    </li>
  );

  return (
    <div className="shell py-12 sm:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-brass">{m.account.myStay}</p>
          <h1 className="display mt-3 text-4xl sm:text-6xl">{fmt(t.welcome, { name: user.name.split(" ")[0] })}</h1>
        </div>
        <form action={logout}>
          <button className="btn btn-outline btn-sm">{t.signOut}</button>
        </form>
      </div>

      <section className="mt-12" aria-labelledby="upcoming">
        <h2 id="upcoming" className="display text-3xl">{t.upcoming}</h2>
        {upcoming.length ? (
          <ul className="mt-4 divide-y divide-stone border-y border-stone">{upcoming.map(row)}</ul>
        ) : (
          <div className="mt-4 bg-travertine p-8">
            <p className="text-lg">{t.none}</p>
            <Link href="/book" className="btn btn-primary mt-5">{t.book}</Link>
          </div>
        )}
      </section>

      {requests.length ? (
        <section className="mt-14" aria-labelledby="requests">
          <h2 id="requests" className="display text-3xl">{t.requests}</h2>
          <ul className="mt-4 divide-y divide-stone border-y border-stone">
            {requests.map((r) => (
              <li key={r.id}>
                <Link href={`/account/requests/${r.id}`} className="flex flex-wrap items-center justify-between gap-3 py-4 hover:bg-travertine sm:px-4">
                  <span>
                    <span className="text-muted">{fmt(m.account.ticketMeta, { number: r.number, kind: m.common.ticket.kind[r.kind] })} · </span>
                    {guestSubject(r.subject, m)}
                  </span>
                  <TicketBadge status={r.status} labels={m.account.ticketStatus} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {past.length ? (
        <section className="mt-14" aria-labelledby="past">
          <h2 id="past" className="display text-3xl">{t.past}</h2>
          <ul className="mt-4 divide-y divide-stone border-y border-stone">{past.map(row)}</ul>
        </section>
      ) : null}

      <section className="mt-16 grid gap-12 lg:grid-cols-2" aria-label={t.settings}>
        <div>
          <h2 className="display text-3xl">{t.details.title}</h2>
          <ActionForm action={updateProfile} className="mt-5 grid gap-4">
            <div>
              <label className="label" htmlFor="p-name">{t.details.name}</label>
              <input id="p-name" name="name" className="field" defaultValue={user.name} required autoComplete="name" />
            </div>
            <div>
              <label className="label" htmlFor="p-email">{t.details.email}</label>
              <input id="p-email" className="field bg-travertine" value={user.email} readOnly aria-describedby="p-email-hint" />
              <p id="p-email-hint" className="mt-1 text-sm text-muted">{t.details.emailHint}</p>
            </div>
            <div>
              <label className="label" htmlFor="p-phone">{t.details.phone}</label>
              <input id="p-phone" name="phone" type="tel" className="field" defaultValue={user.phone ?? ""} autoComplete="tel" />
            </div>
            <div><SubmitButton className="btn btn-ink">{t.details.save}</SubmitButton></div>
          </ActionForm>
        </div>
        <div>
          <h2 className="display text-3xl">{t.password.title}</h2>
          {hasPassword ? (
            <ActionForm action={changePassword} resetOnSuccess className="mt-5 grid gap-4">
              <div>
                <label className="label" htmlFor="pw-current">{t.password.current}</label>
                <input id="pw-current" name="current" type="password" className="field" required autoComplete="current-password" />
              </div>
              <div>
                <label className="label" htmlFor="pw-new">{t.password.new}</label>
                <input id="pw-new" name="password" type="password" className="field" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
              </div>
              <div><SubmitButton className="btn btn-ink">{t.password.change}</SubmitButton></div>
            </ActionForm>
          ) : (
            <ChoosePassword />
          )}
        </div>
      </section>
    </div>
  );
}
