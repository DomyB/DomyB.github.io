import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { register } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { getCurrentUser } from "@/lib/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export const metadata: Metadata = { title: "Create an account", robots: { index: false } };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect("/account");
  return (
    <AuthCard title="Create an account" lead="One place for your bookings, payments and requests during your stay.">
      <ActionForm action={register} className="grid gap-5">
        <input type="hidden" name="next" value={next ?? ""} />
        <div>
          <label className="label" htmlFor="name">Full name</label>
          <input id="name" name="name" className="field" autoComplete="name" required minLength={2} maxLength={120} />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="phone">Telephone <span className="normal-case tracking-normal">(optional)</span></label>
          <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" maxLength={40} />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="field" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} aria-describedby="pw-hint" />
          <p id="pw-hint" className="mt-1 text-sm text-muted">At least {MIN_PASSWORD_LENGTH} characters.</p>
        </div>
        <SubmitButton pendingLabel="Creating…" className="btn btn-primary w-full">Create account</SubmitButton>
      </ActionForm>
      <p className="mt-6 text-sm">
        Already registered? <Link className="link" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign in</Link>
      </p>
    </AuthCard>
  );
}
