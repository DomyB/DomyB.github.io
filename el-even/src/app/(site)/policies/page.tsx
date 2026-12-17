import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { localizeProperty } from "@/content/localize";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { getSettings, paymentOptions } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.legal.policies.metaTitle, description: m.legal.policies.metaDescription };
}

export default async function PoliciesPage() {
  const { locale, m } = await getI18n();
  const t = m.legal.policies;
  const property = localizeProperty(locale);
  const settings = await getSettings();
  const options = paymentOptions(settings);
  const { checkInFrom, checkOutBy } = settings.stay;
  const ask = rich(t.ask, { a: (c) => <a className="link" href={`mailto:${property.contact.email}`}>{c}</a> });
  const accountLink = (c: string) => <Link className="link" href="/account">{c}</Link>;

  const rows: { title: string; body: React.ReactNode }[] = [
    { title: t.checkIn, body: checkInFrom ? fmt(t.checkInFrom, { time: checkInFrom }) : ask },
    { title: t.checkOut, body: checkOutBy ? fmt(t.checkOutBy, { time: checkOutBy }) : ask },
    {
      title: t.payment,
      body: options.length ? (
        <ul className="space-y-2">
          {options.map((choice) => (
            <li key={choice}>
              <strong className="font-semibold">{m.common.payment.options[choice].label}.</strong> {m.common.payment.options[choice].detail}
            </li>
          ))}
        </ul>
      ) : (
        t.paymentArranged
      ),
    },
    { title: t.changes, body: rich(t.changesBody, { a: accountLink }) },
    { title: t.during, body: rich(t.duringBody, { a: accountLink }) },
    { title: t.data, body: rich(t.dataBody, { a: (c) => <Link className="link" href="/privacy">{c}</Link> }) },
  ];

  return (
    <>
      <PageIntro eyebrow={t.eyebrow} title={t.title} />
      <div className="shell pb-24">
        <dl className="max-w-4xl divide-y divide-stone border-y border-stone">
          {rows.map((r) => (
            <div key={r.title} className="grid gap-2 py-6 sm:grid-cols-[14rem_1fr]">
              <dt className="display text-2xl">{r.title}</dt>
              <dd className="text-muted">{r.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}
