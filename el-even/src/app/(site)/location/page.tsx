import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { property } from "@/content/property";

export const metadata: Metadata = {
  title: "Location",
  description: "El-Even apartments are in Rome; a villa in the Roman countryside is on its way. Arrival details are shared with each booking.",
};

export default function LocationPage() {
  const { location } = property;
  const addresses: readonly string[] | null = location.apartmentAddresses;
  const mapUrl: string | null = location.mapUrl;
  return (
    <>
      <PageIntro eyebrow="Location" title="In Rome’s most exclusive areas">
        <p>The apartments are in Rome. A second address, a villa in the Roman countryside, is on its way.</p>
      </PageIntro>

      <div className="shell grid gap-x-16 gap-y-14 pb-24 lg:grid-cols-2">
        <section className="rule pt-8" aria-labelledby="loc-apartments">
          <h2 id="loc-apartments" className="display text-3xl sm:text-4xl">
            The apartments
          </h2>
          <dl className="mt-6 divide-y divide-stone border-y border-stone">
            <div className="flex justify-between gap-6 py-3">
              <dt className="text-muted">City</dt>
              <dd>Rome, Italy</dd>
            </div>
            <div className="flex justify-between gap-6 py-3">
              <dt className="text-muted">Addresses</dt>
              <dd className="max-w-[60%] text-right">{addresses?.length ? addresses.join(" · ") : "Sent to you by the team with your booking"}</dd>
            </div>
          </dl>
          {mapUrl ? (
            <a href={mapUrl} className="btn btn-outline mt-6" rel="noopener" target="_blank">
              Open directions in Maps
            </a>
          ) : (
            <p className="mt-6 text-muted">
              Exact addresses and directions are not published here yet. The team sends them, with arrival instructions, once a stay is booked. If you need to know the neighbourhood before booking, just ask.
            </p>
          )}
        </section>

        <section className="rule pt-8" aria-labelledby="loc-villa">
          <h2 id="loc-villa" className="display text-3xl sm:text-4xl">
            The villa <span className="eyebrow ml-2 align-middle text-rosso">Coming soon</span>
          </h2>
          <dl className="mt-6 divide-y divide-stone border-y border-stone">
            {property.villa.facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-6 py-3">
                <dt className="text-muted">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 text-muted">Its location will be published when the villa opens.</p>
        </section>

        <section className="bg-travertine p-8 lg:col-span-2" aria-labelledby="loc-arrival">
          <h2 id="loc-arrival" className="display text-3xl">
            Planning your arrival
          </h2>
          <p className="mt-3 max-w-2xl text-muted">
            Tell the team how and when you are arriving and they will help with the details. Guests with a booking can also send a message from their account.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <a href={`mailto:${property.contact.email}?subject=Arrival`} className="btn btn-ink">
              {property.contact.email}
            </a>
            <Link href="/account" className="btn btn-outline">
              My stay
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
