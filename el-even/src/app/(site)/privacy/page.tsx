import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { property } from "@/content/property";

export const metadata: Metadata = { title: "Privacy", description: "How El-Even handles personal data on this website." };

export default function PrivacyPage() {
  const sections: { title: string; body: React.ReactNode }[] = [
    {
      title: "Data controller",
      body: (
        <>
          {property.legal.company}, {property.legal.registeredOffice}. Contact for privacy matters:{" "}
          <a className="link" href={`mailto:${property.legal.privacyEmail}`}>{property.legal.privacyEmail}</a>.
        </>
      ),
    },
    {
      title: "What this website stores",
      body: "When you create an account or book: your name, email address, telephone number if you give one, a protected (hashed) form of your password, your stay dates, the number of guests and any notes you add. When you send an enquiry, a request or a complaint: its content and your contact details. Staff see only what their role needs; housekeeping and service staff do not see contact or payment details.",
    },
    {
      title: "Payments",
      body: "Online payments are made on a page hosted by Stripe. Card and wallet details are entered there and never reach this website; we store only the amount, the outcome and Stripe’s reference for the payment.",
    },
    {
      title: "Cookies",
      body: "One strictly necessary cookie keeps you signed in. This website sets no advertising, profiling or analytics cookies, and fonts are served from our own address.",
    },
    {
      title: "Why, and for how long",
      body: "Data is used to manage your booking and stay, to answer you, and to meet legal obligations that apply to accommodation in Italy. Retention periods are those required by law for booking and tax records.",
    },
    {
      title: "Your rights",
      body: (
        <>
          Under the GDPR you may ask to access, correct or erase your data, or to restrict or object to its use. Write to{" "}
          <a className="link" href={`mailto:${property.legal.privacyEmail}`}>{property.legal.privacyEmail}</a>.
        </>
      ),
    },
  ];
  return (
    <>
      <PageIntro eyebrow="Legal" title="Privacy" />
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
