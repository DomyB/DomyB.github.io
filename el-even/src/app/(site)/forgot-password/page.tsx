import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.auth.forgot.metaTitle, robots: { index: false } };
}

export default async function ForgotPasswordPage() {
  const t = (await getI18n()).m.auth.forgot;
  return (
    <AuthCard title={t.title} lead={t.lead}>
      <ActionForm action={requestPasswordReset} className="grid gap-5">
        <div>
          <label className="label" htmlFor="email">{t.email}</label>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required />
        </div>
        <SubmitButton pendingLabel={t.submitting} className="btn btn-primary w-full">{t.submit}</SubmitButton>
      </ActionForm>
      <p className="mt-6 text-sm"><Link className="link" href="/login">{t.back}</Link></p>
    </AuthCard>
  );
}
