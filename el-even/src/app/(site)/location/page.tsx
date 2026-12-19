import type { Metadata } from "next";
import Link from "next/link";
import { HouseMap } from "@/components/house-map";
import { directionsUrl } from "@/components/map-embed";
import { PreviewNotice } from "@/components/sample";
import { formatDistance, nearbyPlaces, publicHouse } from "@/content/house";
import { localizeHouse, localizeProperty } from "@/content/localize";
import { fmt } from "@/i18n/format";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.location.metaTitle, description: m.location.metaDescription };
}

export default async function LocationPage() {
  const { locale, m, f } = await getI18n();
  const t = m.location;
  const original = publicHouse();
  const house = original ? localizeHouse(original, locale) : null;
  const property = localizeProperty(locale);
  const address = house ? `${house.address.street}, ${house.address.postcode} ${house.address.city}` : "";
  const [line1, line2] = house ? t.title.map((line) => fmt(line, { place: house.address.neighbourhood })) : t.titleFallback;
  return (
    <>
      <header className="shell pb-14 pt-16 sm:pb-20 sm:pt-28">
        <p className="eyebrow rise text-brass">{t.eyebrow}</p>
        <h1 className="display mt-6 max-w-5xl text-6xl leading-[0.98] sm:text-8xl">
          <span className="line-mask">
            <span>{line1}</span>
          </span>
          <span className="line-mask">
            <span style={{ "--d": "120ms" } as React.CSSProperties}>
              <span className="accent text-rosso">{line2}</span>
            </span>
          </span>
        </h1>
        <p className="rise mt-8 max-w-2xl text-lg text-muted" style={{ animationDelay: "350ms" }}>
          {house ? fmt(t.intro, { address }) : t.introFallback}
        </p>
      </header>

      <div className="shell pb-24">
        {house ? (
          <section aria-labelledby="loc-map">
            <h2 id="loc-map" className="sr-only">
              {t.mapHeading}
            </h2>
            <HouseMap
              house={{ label: house.name, address, lat: house.address.lat, lon: house.address.lon }}
              places={nearbyPlaces(house).map((p) => ({ name: p.name, kind: p.kind, note: p.note, lat: p.lat, lon: p.lon, distance: formatDistance(p.km, f) }))}
              directionsHref={directionsUrl(house.address.lat, house.address.lon)}
            />
            {!house.verified ? (
              <div className="mt-12 max-w-3xl">
                <PreviewNotice>{t.sample}</PreviewNotice>
              </div>
            ) : null}
          </section>
        ) : (
          <section className="rule max-w-3xl pt-8" aria-labelledby="loc-house">
            <h2 id="loc-house" className="display text-3xl sm:text-4xl">
              {t.house.heading}
            </h2>
            <p className="mt-6 text-muted">{t.house.ask}</p>
          </section>
        )}

        <div className="mt-24 grid gap-x-16 gap-y-14 lg:grid-cols-2">
          <section aria-labelledby="loc-villa" data-reveal>
            <p className="eyebrow tick text-brass">{t.villa.eyebrow}</p>
            <h2 id="loc-villa" className="display text-4xl sm:text-5xl">
              {t.villa.heading}
            </h2>
            <dl className="mt-6 divide-y divide-stone border-y border-stone">
              {property.villa.facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-6 py-3">
                  <dt className="text-muted">{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-muted">{t.villa.note}</p>
          </section>

          <section className="bg-travertine p-8 sm:p-12" aria-labelledby="loc-arrival" data-reveal style={{ "--d": "150ms" } as React.CSSProperties}>
            <h2 id="loc-arrival" className="display text-4xl">
              {t.arrival.heading}
            </h2>
            <p className="mt-4 text-muted">{t.arrival.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(t.arrival.subject)}`} className="btn btn-ink">
                {property.contact.email}
              </a>
              <Link href="/account" className="btn btn-outline">
                {m.client.nav.myStay}
              </Link>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
