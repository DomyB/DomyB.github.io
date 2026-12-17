import { and, count, eq, inArray } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { StaffNav } from "@/components/staff-nav";
import { db } from "@/db";
import { tickets } from "@/db/schema";
import { requireStaff } from "@/lib/auth";
import { can, ROLE_LABELS, visibleDepartments } from "@/lib/permissions";

export const metadata: Metadata = { title: { default: "Back office", template: "%s · El-Even back office" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function StaffLayout({ children }: { children: React.ReactNode }) {
  const user = await requireStaff();
  const role = user.role;
  const full = role === "owner" || role === "manager";
  const [{ open }] = await db
    .select({ open: count() })
    .from(tickets)
    .where(and(eq(tickets.status, "open"), inArray(tickets.department, visibleDepartments(role)), full ? undefined : eq(tickets.kind, "service")));

  const items = [
    can(role, "dashboard") && { href: "/staff", label: "Today" },
    can(role, "reservations") && { href: "/staff/reservations", label: "Reservations" },
    can(role, "tickets") && { href: "/staff/requests", label: full ? "Requests & complaints" : "Requests", count: open },
    can(role, "housekeeping") && { href: "/staff/housekeeping", label: "Housekeeping" },
    can(role, "units") && { href: "/staff/units", label: "Apartments & rates" },
    can(role, "team") && { href: "/staff/team", label: "Team" },
    can(role, "settings") && { href: "/staff/settings", label: "Settings" },
    can(role, "audit") && { href: "/staff/activity", label: "Activity log" },
  ].filter((i): i is { href: string; label: string; count?: number } => Boolean(i));

  return (
    <div className="flex min-h-screen flex-1 flex-col bg-travertine text-[0.9375rem] lg:flex-row">
      <aside className="on-dark bg-night text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-6 py-4 lg:block lg:py-6">
          <Link href="/staff" className="display text-2xl">El-Even</Link>
          <p className="eyebrow text-white/55 lg:mt-1">Back office</p>
        </div>
        <StaffNav items={items} />
        <div className="hidden border-t border-white/15 px-6 py-5 lg:mt-6 lg:block">
          <p className="font-semibold">{user.name}</p>
          <p className="text-sm text-white/60">{ROLE_LABELS[role]}</p>
          <form action={logout} className="mt-3">
            <button className="text-sm underline underline-offset-4 hover:text-white">Sign out</button>
          </form>
          <Link href="/" className="mt-2 block text-sm text-white/60 underline underline-offset-4 hover:text-white">View website</Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-3 border-b border-stone bg-paper px-5 py-2 text-sm lg:hidden">
          <span>{user.name} · {ROLE_LABELS[role]}</span>
          <form action={logout}><button className="underline underline-offset-4">Sign out</button></form>
        </div>
        <main id="main" className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
