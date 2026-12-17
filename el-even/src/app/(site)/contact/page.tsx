import type { Metadata } from "next";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PageIntro } from "@/components/page-intro";
import { property } from "@/content/property";
import { sendEnquiry } from "./actions";

export const metadata: Metadata = {
  title: "Contact",
  description: "For enquiries, bookings or special requests regarding your stay in Rome, reach the El-Even team directly.",
};

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Get in touch">
        <p>We believe in personal hospitality. For enquiries, bookings or any special request regarding your stay in Rome, reach out to us directly.</p>
      </PageIntro>
      <div className="shell grid gap-16 pb-24 lg:grid-cols-[1fr_1.3fr]">
        <section aria-labelledby="direct">
          <h2 id="direct" className="eyebrow text-brass">
            Directly
          </h2>
          <a href={`mailto:${property.contact.email}`} className="display link mt-4 block break-words text-3xl sm:text-4xl">
            {property.contact.email}
          </a>
          <dl className="mt-10 divide-y divide-stone border-y border-stone text-base">
            <div className="py-4">
              <dt className="eyebrow text-muted">Company</dt>
              <dd className="mt-1">{property.legal.company}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow text-muted">Registered office</dt>
              <dd className="mt-1">{property.legal.registeredOffice}</dd>
            </div>
            <div className="py-4">
              <dt className="eyebrow text-muted">Already booked?</dt>
              <dd className="mt-1">
                Sign in to <a className="link" href="/account">your stay</a> to message the team about your booking.
              </dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="write" className="bg-travertine p-6 sm:p-10">
          <h2 id="write" className="display text-3xl">
            Write to the team
          </h2>
          <ActionForm action={sendEnquiry} resetOnSuccess className="mt-6 grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="c-name">Name</label>
                <input id="c-name" name="name" className="field" autoComplete="name" required maxLength={120} />
              </div>
              <div>
                <label className="label" htmlFor="c-email">Email</label>
                <input id="c-email" name="email" type="email" className="field" autoComplete="email" required />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="c-subject">Subject</label>
              <input id="c-subject" name="subject" className="field" maxLength={140} />
            </div>
            <div>
              <label className="label" htmlFor="c-message">Message</label>
              <textarea id="c-message" name="message" className="field min-h-40" required minLength={10} maxLength={4000} />
            </div>
            {/* Not for people: left empty by humans, filled by bots. */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="c-website">Website</label>
              <input id="c-website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            <p className="text-sm text-muted">
              Your name and email are used only to answer you. See the <a className="link" href="/privacy">privacy notice</a>.
            </p>
            <div>
              <SubmitButton pendingLabel="Sending…">Send message</SubmitButton>
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
