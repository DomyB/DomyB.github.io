import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { property } from "@/content/property";
import { getSettings, paymentOptions } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Stay information", description: "Arrival and departure, payment, and how to reach the team during your stay at El-Even." };

export default async function PoliciesPage() {
  const settings = await getSettings();
  const options = paymentOptions(settings);
  const { checkInFrom, checkOutBy } = settings.stay;
  const ask = (
    <>
      Confirmed by the team with your booking. <a className="link" href={`mailto:${property.contact.email}`}>Ask us</a> if you need to know in advance.
    </>
  );

  const rows: { title: string; body: React.ReactNode }[] = [
    { title: "Check-in", body: checkInFrom ? `From ${checkInFrom}.` : ask },
    { title: "Check-out", body: checkOutBy ? `By ${checkOutBy}.` : ask },
    {
      title: "Payment",
      body: options.length ? (
        <ul className="space-y-2">
          {options.map((o) => (
            <li key={o.choice}>
              <strong className="font-semibold">{o.label}.</strong> {o.detail}
            </li>
          ))}
        </ul>
      ) : (
        "Payment is arranged directly with the team after you send a booking request. Nothing is charged on this website."
      ),
    },
    { title: "Changes and cancellation", body: <>Send a request from <Link className="link" href="/account">your stay</Link> or by email. The terms that apply are the ones the team confirms with your booking.</> },
    { title: "During your stay", body: <>Guests can ask for service, housekeeping or help, and report a problem, from <Link className="link" href="/account">their account</Link>. Every message reaches the team responsible.</> },
    { title: "Your data", body: <>See the <Link className="link" href="/privacy">privacy notice</Link>.</> },
  ];

  return (
    <>
      <PageIntro eyebrow="For guests" title="Stay information" />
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
