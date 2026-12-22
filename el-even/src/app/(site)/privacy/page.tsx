import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { localizeProperty } from "@/content/localize";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.legal.privacy.metaTitle, description: m.legal.privacy.metaDescription };
}

export default async function PrivacyPage() {
  const { locale, m } = await getI18n();
  const t = m.legal.privacy;
  const property = localizeProperty(locale);
  const email = property.legal.privacyEmail;
  const mail = (c: string) => <a className="link" href={`mailto:${email}`}>{c}</a>;
  const sections: { title: string; body: React.ReactNode }[] = [
    {
      title: t.controller.title,
      body: rich(fmt(t.controller.body, { company: property.legal.company, office: property.legal.registeredOffice, email }), { a: mail }),
    },
    { title: t.stored.title, body: t.stored.body },
    { title: t.payments.title, body: t.payments.body },
    { title: t.cookies.title, body: t.cookies.body },
    { title: t.purpose.title, body: t.purpose.body },
    { title: t.rights.title, body: rich(fmt(t.rights.body, { email }), { a: mail }) },
  ];
  return (
    <>
      <PageIntro eyebrow={t.eyebrow} title={t.title} />
      <div className="shell pb-24">
        <dl className="max-w-4xl divide-y divide-stone border-y border-stone">
          {sections.map((s) => (
            <div key={s.title} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr]">
              <dt className="display text-2xl">{s.title}</dt>
              <dd className="text-muted">{s.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
