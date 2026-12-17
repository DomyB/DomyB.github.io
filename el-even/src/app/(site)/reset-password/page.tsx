import type { Metadata } from "next";
import Link from "next/link";
import { resetPassword } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  if (!token) {
    return (
      <AuthCard title="Link not valid" lead="This reset link is incomplete.">
        <Link className="btn btn-primary" href="/forgot-password">Request a new link</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Choose a new password">
      <ActionForm action={resetPassword} className="grid gap-5">
        <input type="hidden" name="token" value={token} />
        <div>
          <label className="label" htmlFor="password">New password</label>
          <input id="password" name="password" type="password" className="field" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} autoFocus />
          <p className="mt-1 text-sm text-muted">At least {MIN_PASSWORD_LENGTH} characters. You will be signed out on all devices.</p>
        </div>
        <SubmitButton className="btn btn-primary w-full">Save password</SubmitButton>
      </ActionForm>
    </AuthCard>
  );
}
