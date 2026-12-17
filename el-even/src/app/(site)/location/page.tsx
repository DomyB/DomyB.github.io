import type { Metadata } from "next";
import Link from "next/link";
import { MapEmbed, directionsUrl } from "@/components/map-embed";
import { PageIntro } from "@/components/page-intro";
import { PreviewNotice } from "@/components/photo";
import { property } from "@/content/property";
import { publicUnits } from "@/content/units";

export const metadata: Metadata = {
  title: "Location",
  description: "El-Even apartments are in Rome; a villa in the Roman countryside is on its way. Arrival details are shared with each booking.",
};

export default function LocationPage() {
  const placed = publicUnits().filter((u) => u.location);
  const anySample = placed.some((u) => !u.verified);
  return (
    <>
      <PageIntro eyebrow="Location" title="In Rome’s most exclusive areas">
        <p>The apartments are in Rome. A second address, a villa in the Roman countryside, is on its way.</p>
      </PageIntro>

      <div className="shell pb-24">
        {placed.length ? (
          <section aria-labelledby="loc-apartments">
            <h2 id="loc-apartments" className="sr-only">
              The apartments
            </h2>
            <ul className="space-y-20">
              {placed.map((unit, i) => (
                <li key={unit.slug} className="grid items-center gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
                  <div className={i % 2 ? "lg:order-2" : ""}>
                    <p className="eyebrow tick text-brass">{unit.location!.neighbourhood}</p>
                    <h3 className="display text-4xl sm:text-5xl">{unit.name}</h3>
                    <p className="mt-4 text-lg text-muted">{unit.location!.address}</p>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <a href={directionsUrl(unit.location!.lat, unit.location!.lon)} className="btn btn-outline" target="_blank" rel="noopener">
                        Directions
                      </a>
                      <Link href={`/apartments/${unit.slug}`} className="btn btn-ink">
                        View apartment
                      </Link>
                    </div>
                  </div>
                  <MapEmbed lat={unit.location!.lat} lon={unit.location!.lon} label={`${unit.name}, ${unit.location!.address}`} className="h-80 sm:h-96" />
                </li>
              ))}
            </ul>
            {anySample ? (
              <div className="mt-16 max-w-3xl">
                <PreviewNotice>These addresses are samples chosen for demonstration. El-Even has not yet published where its apartments are.</PreviewNotice>
              </div>
            ) : null}
          </section>
        ) : (
          <section className="rule max-w-3xl pt-8" aria-labelledby="loc-apartments">
            <h2 id="loc-apartments" className="display text-3xl sm:text-4xl">
              The apartments
            </h2>
            <p className="mt-6 text-muted">
              Exact addresses and directions are not published here yet. The team sends them, with arrival instructions, once a stay is booked. If you need to know the neighbourhood before booking, just ask.
            </p>
          </section>
        )}

        <div className="mt-24 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <section aria-labelledby="loc-villa">
            <p className="eyebrow tick text-brass">Coming soon</p>
            <h2 id="loc-villa" className="display text-3xl sm:text-4xl">
              The villa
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

          <section className="bg-travertine p-8 sm:p-10" aria-labelledby="loc-arrival">
            <h2 id="loc-arrival" className="display text-3xl">
              Planning your arrival
            </h2>
            <p className="mt-3 text-muted">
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
      </div>
    </>
  );
}
