import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { login } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { getCurrentUser, safeNext } from "@/lib/auth";
import { DEMO_ACCOUNTS, DEMO_PASSWORD, demoMode } from "@/lib/demo";
import { isStaff, staffHome } from "@/lib/permissions";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; reset?: string }> }) {
  const { next, reset } = await searchParams;
  const user = await getCurrentUser();
  if (user) redirect(isStaff(user.role) ? staffHome(user.role) : safeNext(next, "/account"));
  const forStaff = next?.startsWith("/staff");

  return (
    <AuthCard title={forStaff ? "Staff sign-in" : "Sign in"} lead={forStaff ? "For the El-Even team." : "See your booking, pay, and message the team during your stay."}>
      {reset ? <p className="mb-5 border-l-2 border-ok bg-ok/5 px-3 py-2 text-sm text-ok">Your password has been changed. Sign in with the new one.</p> : null}
      <ActionForm action={login} className="grid gap-5">
        <input type="hidden" name="next" value={next ?? ""} />
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="field" autoComplete="username" required autoFocus />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="field" autoComplete="current-password" required />
        </div>
        <SubmitButton pendingLabel="Signing in…" className="btn btn-primary w-full">Sign in</SubmitButton>
      </ActionForm>
      <div className="mt-6 flex flex-wrap justify-between gap-3 text-sm">
        <Link className="link" href="/forgot-password">Forgotten your password?</Link>
        {!forStaff ? <Link className="link" href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create an account</Link> : null}
      </div>
      {demoMode() ? (
        <aside className="mt-8 border border-warn bg-warn/5 p-4 text-sm" role="note">
          <p className="font-semibold">Demonstration accounts</p>
          <p className="mt-1 text-muted">Password for all of them: <span className="font-mono text-ink">{DEMO_PASSWORD}</span></p>
          <ul className="mt-2 space-y-1">
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}><span className="font-mono">{a.email}</span> · {a.role}</li>
            ))}
          </ul>
        </aside>
      ) : null}
    </AuthCard>
  );
}
