import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, demoMode } from "@/lib/demo";
import { isStaff, staffHome } from "@/lib/permissions";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.auth.login.metaTitle, robots: { index: false } };
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(isStaff(user.role) ? staffHome(user.role) : safeNext(next, "/account"));
  const forStaff = next?.startsWith("/staff");
  const { m } = await getI18n();
  const t = m.auth.login;

  return (
    <AuthCard title={forStaff ? t.staffTitle : t.title} lead={forStaff ? t.staffLead : t.lead}>
      {reset ? <p className="mb-5 border-l-2 border-ok bg-ok/5 px-3 py-2 text-sm text-ok">{t.reset}</p> : null}
      <ActionForm action={login} className="grid gap-5">
        <input type="hidden" name="next" value={next ?? ""} />
        <div>
          <label className="label" htmlFor="email">{t.email}</label>
          <input id="email" name="email" type="email" className="field" autoComplete="username" required autoFocus />
        </div>
        <div>
          <label className="label" htmlFor="password">{t.password}</label>
          <input id="password" name="password" type="password" className="field" autoComplete="current-password" required />
        </div>
        <SubmitButton pendingLabel={t.submitting} className="btn btn-primary w-full">{t.submit}</SubmitButton>
      </ActionForm>
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm">
        <Link className="link" href="/forgot-password">{t.forgot}</Link>
        {!forStaff ? <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{t.register}</Link> : null}
      </div>
      {demoMode() ? (
        <aside className="mt-8 border border-warn bg-warn/5 p-4 text-sm" role="note">
          <p className="font-semibold">{t.demo.title}</p>
          <p className="mt-1 text-muted">{rich(t.demo.password, { code: (c) => <span className="font-mono text-ink">{fmt(c, { password: DEMO_PASSWORD })}</span> })}</p>
          <ul className="mt-2 space-y-1">
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}><span className="font-mono">{a.email}</span> · {m.common.roles[a.role]}</li>
            ))}
          </ul>
        </aside>
      ) : null}
    </AuthCard>
  );
}
