import type { Metadata } from "next";
import Link from "next/link";
import { HouseMap } from "@/components/house-map";
import { directionsUrl } from "@/components/map-embed";
import { PreviewNotice } from "@/components/photo";
import { formatDistance, nearbyPlaces, publicHouse } from "@/content/house";
import { property } from "@/content/property";

export const metadata: Metadata = {
  title: "Location",
  description: "Where the El-Even house is in Rome and what is around it. A villa in the Roman countryside is on its way.",
};

export default function LocationPage() {
  const house = publicHouse();
  return (
    <>
      <header className="shell pb-14 pt-16 sm:pb-20 sm:pt-28">
        <p className="eyebrow rise text-brass">Location</p>
        <h1 className="display mt-6 max-w-5xl text-6xl leading-[0.98] sm:text-8xl">
          <span className="line-mask">
            <span>{house ? `${house.address.neighbourhood},` : "In one of Rome’s"}</span>
          </span>
          <span className="line-mask">
            <span style={{ "--d": "120ms" } as React.CSSProperties}>
              <span className="accent text-rosso">{house ? "Rome" : "most exclusive areas"}</span>
            </span>
          </span>
        </h1>
        <p className="rise mt-8 max-w-2xl text-lg text-muted" style={{ animationDelay: "350ms" }}>
          {house
            ? `One house, one address: ${house.address.street}, ${house.address.postcode} ${house.address.city}. Choose a place to see how it sits beside the house.`
            : "El-Even is one house in Rome. Its address and directions are sent, with arrival instructions, once a stay is booked."}
        </p>
      </header>

      <div className="shell pb-24">
        {house ? (
          <section aria-labelledby="loc-map">
            <h2 id="loc-map" className="sr-only">
              The house and what is nearby
            </h2>
            <HouseMap
              house={{ label: house.name, address: `${house.address.street}, ${house.address.postcode} ${house.address.city}`, lat: house.address.lat, lon: house.address.lon }}
              places={nearbyPlaces(house).map((p) => ({ name: p.name, kind: p.kind, note: p.note, lat: p.lat, lon: p.lon, distance: formatDistance(p.km) }))}
              directionsHref={directionsUrl(house.address.lat, house.address.lon)}
            />
            {!house.verified ? (
              <div className="mt-12 max-w-3xl">
                <PreviewNotice>This address is a sample chosen for demonstration; El-Even has not yet published where the house is. The places around it are real, and their distances are measured from the sample address.</PreviewNotice>
              </div>
            ) : null}
          </section>
        ) : (
          <section className="rule max-w-3xl pt-8" aria-labelledby="loc-house">
            <h2 id="loc-house" className="display text-3xl sm:text-4xl">
              The house
            </h2>
            <p className="mt-6 text-muted">If you need to know the neighbourhood before booking, just ask.</p>
          </section>
        )}

        <div className="mt-24 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <section aria-labelledby="loc-villa" data-reveal>
            <p className="eyebrow tick text-brass">Coming soon</p>
            <h2 id="loc-villa" className="display text-4xl sm:text-5xl">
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

          <section className="bg-travertine p-8 sm:p-12" aria-labelledby="loc-arrival" data-reveal style={{ "--d": "150ms" } as React.CSSProperties}>
            <h2 id="loc-arrival" className="display text-4xl">
              Planning your arrival
            </h2>
            <p className="mt-4 text-muted">Tell the team how and when you are arriving and they will help with the details. Guests with a booking can also send a message from their account.</p>
            <div className="mt-8 flex flex-wrap gap-3">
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
