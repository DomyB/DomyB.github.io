import type { Metadata } from "next";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PageIntro } from "@/components/page-intro";
import { localizeProperty } from "@/content/localize";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { sendEnquiry } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.legal.contact.metaTitle, description: m.legal.contact.metaDescription };
}

export default async function ContactPage() {
  const { locale, m } = await getI18n();
  const t = m.legal.contact;
  const property = localizeProperty(locale);
  return (
    <>
      <PageIntro eyebrow={t.eyebrow} title={t.title}>
        <p>{t.intro}</p>
      </PageIntro>
      <div className="shell grid gap-16 pb-24 lg:grid-cols-[1fr_1.3fr]">
        <section aria-labelledby="direct">
          <h2 id="direct" className="eyebrow text-brass">
            {t.directly}
          </h2>
          <a href={`mailto:${property.contact.email}`} className="display link mt-4 block break-words text-3xl sm:text-4xl">
            {property.contact.email}
          </a>
          <dl className="mt-10 divide-y divide-stone border-y border-stone text-base">
            <div className="py-4">
              <dt className="eyebrow text-muted">{t.company}</dt>
              <dd className="mt-1">{property.legal.company}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow text-muted">{t.registeredOffice}</dt>
              <dd className="mt-1">{property.legal.registeredOffice}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow text-muted">{t.alreadyBooked}</dt>
              <dd className="mt-1">
                {rich(t.alreadyBookedBody, { a: (c) => <a className="link" href="/account">{c}</a> })}
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="write" className="bg-travertine p-6 sm:p-10">
          <h2 id="write" className="display text-3xl">
            {t.write}
          </h2>
          <ActionForm action={sendEnquiry} resetOnSuccess className="mt-6 grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="c-name">{t.form.name}</label>
                <input id="c-name" name="name" className="field" autoComplete="name" required maxLength={120} />
              </div>
              <div>
                <label className="label" htmlFor="c-email">{t.form.email}</label>
                <input id="c-email" name="email" type="email" className="field" autoComplete="email" required />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="c-subject">{t.form.subject}</label>
              <input id="c-subject" name="subject" className="field" maxLength={140} />
            </div>
            <div>
              <label className="label" htmlFor="c-message">{t.form.message}</label>
              <textarea id="c-message" name="message" className="field min-h-40" required minLength={10} maxLength={4000} />
            </div>
            {/* Not for people: left empty by humans, filled by bots. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="c-website">{t.form.website}</label>
              <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <p className="text-sm text-muted">
              {rich(t.form.consent, { a: (c) => <a className="link" href="/privacy">{c}</a> })}
            </p>
            <div>
              <SubmitButton pendingLabel={t.form.sending}>{t.form.send}</SubmitButton>
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
