import type { Metadata } from "next";
import Link from "next/link";
import { resetPassword } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.auth.reset.metaTitle, robots: { index: false }, referrer: "no-referrer" };
}

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  const t = (await getI18n()).m.auth.reset;
  if (!token) {
    return (
      <AuthCard title={t.invalidTitle} lead={t.invalidLead}>
        <Link className="btn btn-primary" href="/forgot-password">{t.requestNew}</Link>
      </AuthCard>
    );
  }
  return (
    <AuthCard title={t.title}>
      <ActionForm action={resetPassword} className="grid gap-5">
        <input type="hidden" name="token" value={token} />
        <div>
          <label className="label" htmlFor="password">{t.password}</label>
          <input id="password" name="password" type="password" className="field" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} autoFocus />
          <p className="mt-1 text-sm text-muted">{fmt(t.hint, { min: MIN_PASSWORD_LENGTH })}</p>
        </div>
        <SubmitButton className="btn btn-primary w-full">{t.save}</SubmitButton>
      </ActionForm>
    </AuthCard>
  );
}
