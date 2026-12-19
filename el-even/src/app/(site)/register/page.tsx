import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { register } from "@/actions/auth";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { AuthCard } from "@/components/auth-card";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.auth.register.metaTitle, robots: { index: false } };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getCurrentUser()) redirect("/account");
  const t = (await getI18n()).m.auth.register;
  return (
    <AuthCard title={t.title} lead={t.lead}>
      <ActionForm action={register} className="grid gap-5">
        <input type="hidden" name="next" value={next ?? ""} />
        <div>
          <label className="label" htmlFor="name">{t.name}</label>
          <input id="name" name="name" className="field" autoComplete="name" required minLength={2} maxLength={120} />
        </div>
        <div>
          <label className="label" htmlFor="email">{t.email}</label>
          <input id="email" name="email" type="email" className="field" autoComplete="email" required />
        </div>
        <div>
          <label className="label" htmlFor="phone">{rich(t.phone, { small: (c) => <span className="normal-case tracking-normal">{c}</span> })}</label>
          <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" maxLength={40} />
        </div>
        <div>
          <label className="label" htmlFor="password">{t.password}</label>
          <input id="password" name="password" type="password" className="field" autoComplete="new-password" required minLength={MIN_PASSWORD_LENGTH} aria-describedby="pw-hint" />
          <p id="pw-hint" className="mt-1 text-sm text-muted">{fmt(t.passwordHint, { min: MIN_PASSWORD_LENGTH })}</p>
        </div>
        <SubmitButton pendingLabel={t.submitting} className="btn btn-primary w-full">{t.submit}</SubmitButton>
      </ActionForm>
      <p className="mt-6 text-sm">
        {rich(t.already, { a: (c) => <Link className="link" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{c}</Link> })}
      </p>
    </AuthCard>
  );
}
