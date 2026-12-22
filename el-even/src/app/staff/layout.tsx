import { and, count, eq, inArray } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { LanguageSwitcher } from "@/components/language-switcher";
import { StaffNav, type StaffNavItem } from "@/components/staff-nav";
import { db } from "@/db";
import { tickets } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { getI18n } from "@/i18n/server";
import { can, visibleDepartments } from "@/lib/permissions";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: { default: m.staff.layout.metaTitle, template: m.staff.layout.metaTemplate }, robots: { index: false, follow: false } };
}
export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const { m } = await getI18n();
  const t = m.staff.layout;
  const role = user.role;
  const full = role === "owner" || role === "manager";
  const [{ open }] = await db
    .select({ open: count() })
    .from(tickets)
    .where(and(eq(tickets.status, "open"), inArray(tickets.department, visibleDepartments(role)), full ? undefined : eq(tickets.kind, "service")));

  const items = ([
    can(role, "dashboard") && { href: "/staff", label: t.nav.today },
    can(role, "reservations") && { href: "/staff/reservations", label: t.nav.reservations },
    can(role, "tickets") && { href: "/staff/requests", label: full ? t.nav.requestsAndComplaints : t.nav.requests, count: open },
    can(role, "housekeeping") && { href: "/staff/housekeeping", label: t.nav.housekeeping },
    can(role, "units") && { href: "/staff/units", label: t.nav.units },
    can(role, "team") && { href: "/staff/team", label: t.nav.team },
    can(role, "settings") && { href: "/staff/settings", label: t.nav.settings },
    can(role, "audit") && { href: "/staff/activity", label: t.nav.activity },
    // The pool has its own back office (bookings of the sunbeds, bar orders, layout), served from public/piscina.
    full && { href: "/piscina/admin", label: t.nav.pool, external: true },
  ] as (StaffNavItem | false)[]).filter((i): i is StaffNavItem => Boolean(i));

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-travertine text-[0.9375rem] lg:flex-row">
      <aside className="on-dark bg-night text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-6 py-4 lg:block lg:py-6">
          <Link href="/staff" className="display text-2xl">El-Even</Link>
          <p className="eyebrow text-white/55 lg:mt-1">{t.backOffice}</p>
        </div>
        <StaffNav items={items} label={t.navLabel} />
        <div className="hidden border-t border-white/15 px-6 py-5 lg:mt-6 lg:block">
          <p className="font-semibold">{user.name}</p>
          <p className="text-sm text-white/60">{m.common.roles[role]}</p>
          <form action={logout} className="mt-3">
            <button className="text-sm underline underline-offset-4 hover:text-white">{t.signOut}</button>
          </form>
          <Link href="/" className="mt-2 block text-sm text-white/60 underline underline-offset-4 hover:text-white">{t.viewWebsite}</Link>
          <LanguageSwitcher placement="up" className="mt-3" />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-stone bg-paper px-5 py-2 text-sm lg:hidden">
          <span>{user.name} · {m.common.roles[role]}</span>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <form action={logout}><button className="underline underline-offset-4">{t.signOut}</button></form>
          </div>
        </div>
        <main id="main" className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
