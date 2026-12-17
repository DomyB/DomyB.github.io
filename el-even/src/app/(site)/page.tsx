import Image from "next/image";
import Link from "next/link";
import { Photo, PreviewNotice } from "@/components/photo";
import { StayForm } from "@/components/stay-form";
import { property } from "@/content/property";
import { publicUnits } from "@/content/units";
import { todayInRome } from "@/lib/dates";

// Rebuilt at most hourly so the earliest bookable date in the calendar stays current.
export const revalidate = 3600;

export default function HomePage() {
  const units = publicUnits();
  const anySample = units.some((u) => !u.verified);

  return (
    <>
      {/* Opening image */}
      <section className="on-dark relative flex h-[92svh] min-h-[36rem] items-end bg-night text-white">
        <Image
          src={anySample ? "/photos/sample/hero-rome-dusk.jpg" : "/photos/rome-trevi-fountain.jpg"}
          alt={anySample ? "Rome at dusk: the dome of St Peter’s above the Tiber and its bridges" : "The Trevi Fountain in Rome, lit at night"}
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/5 to-black/70" aria-hidden="true" />
        <div className="shell relative pb-28 sm:pb-36">
          <p className="eyebrow tick rise text-white/85">Apartments in Rome</p>
          <h1 className="display rise mt-2 max-w-4xl text-[clamp(2.9rem,8vw,6.75rem)]" style={{ animationDelay: "120ms" }}>
            Unusual hospitality in Rome
          </h1>
          <p className="rise mt-6 max-w-xl text-lg text-white/85" style={{ animationDelay: "220ms" }}>
            {property.promise}. A small collection of apartments, each looked after by a dedicated team.
          </p>
        </div>
      </section>

      {/* Booking starts here: dates and guests, one step from the first screen. */}
      {units.length ? (
        <section className="shell relative z-10 -mt-16 sm:-mt-20" aria-labelledby="home-book">
          <div className="border border-stone bg-paper p-5 shadow-[0_30px_70px_-30px_rgb(0_0_0/0.45)] sm:p-8">
            <h2 id="home-book" className="eyebrow mb-5 text-brass">
              Check availability
            </h2>
            <StayForm today={todayInRome()} />
          </div>
        </section>
      ) : null}

      {/* Introduction */}
      <section className="shell grid gap-10 py-24 sm:py-32 lg:grid-cols-[1fr_2fr]">
        <p className="eyebrow tick text-brass">{property.promise}</p>
        <div>
          <p className="display text-3xl leading-[1.2] sm:text-[2.75rem]">{property.introduction[0]}</p>
          <p className="mt-8 max-w-2xl text-lg text-muted">{property.introduction[1]}</p>
          <Link href="/about" className="link mt-8 inline-block font-semibold">
            About El-Even
          </Link>
        </div>
      </section>

      {/* Apartments */}
      <section className="bg-travertine py-24 sm:py-32" aria-labelledby="home-apartments">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow tick text-brass">The collection</p>
              <h2 id="home-apartments" className="display text-4xl sm:text-6xl">
                Apartments
              </h2>
            </div>
            {units.length ? (
              <Link href="/apartments" className="btn btn-outline">
                Compare all
              </Link>
            ) : null}
          </div>

          {units.length ? (
            <ul className="mt-14 grid gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {units.slice(0, 6).map((unit, i) => (
                <li key={unit.slug} className={i === 1 ? "lg:mt-16" : ""}>
                  <Link href={`/apartments/${unit.slug}`} className="group block">
                    <div className="overflow-hidden">
                      <Photo
                        image={unit.images[unit.cover]}
                        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw"
                        className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                      />
                    </div>
                    {unit.specs.neighbourhood ? <p className="eyebrow mt-6 text-brass">{unit.specs.neighbourhood}</p> : null}
                    <h3 className="display mt-2 text-3xl sm:text-4xl">{unit.name}</h3>
                    <p className="mt-3 text-muted">{unit.summary}</p>
                    <p className="mt-4 text-sm">
                      {[unit.specs.sleeps ? `Sleeps ${unit.specs.sleeps}` : null, unit.specs.bedrooms ? `${unit.specs.bedrooms} ${unit.specs.bedrooms === 1 ? "bedroom" : "bedrooms"}` : null, unit.specs.sizeSqm ? `${unit.specs.sizeSqm} sqm` : null]
                        .filter(Boolean)
                        .join("  ·  ")}
                    </p>
                    <span className="eyebrow mt-5 inline-block border-b border-ink pb-1 group-hover:border-rosso group-hover:text-rosso">View apartment</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-12 max-w-2xl">
              <p className="display text-2xl sm:text-3xl">The individual apartments are not yet listed online.</p>
              <p className="mt-4 text-lg text-muted">Write to the team with your dates and they will reply personally with what is available.</p>
              <a href={`mailto:${property.contact.email}?subject=Stay%20enquiry`} className="btn btn-primary mt-8">
                Enquire by email
              </a>
            </div>
          )}

          {anySample ? (
            <div className="mt-16 max-w-3xl">
              <PreviewNotice>
                El-Even has not yet published its individual apartments. The apartments, photographs and locations shown here are samples for demonstration and do not describe real units.
              </PreviewNotice>
            </div>
          ) : null}
        </div>
      </section>

      {/* A pause: one photograph and the property's own line. */}
      <section className="on-dark relative flex min-h-[30rem] items-center bg-night py-28 text-white sm:min-h-[36rem]">
        <Image
          src={anySample ? "/photos/sample/rome-facade.jpg" : "/photos/rome-trevi-fountain.jpg"}
          alt={anySample ? "Shuttered windows on the brick and stone façade of a Roman palazzo" : "The Trevi Fountain in Rome, lit at night"}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/55" aria-hidden="true" />
        <div className="shell relative text-center">
          <p className="display mx-auto max-w-4xl text-4xl leading-[1.15] sm:text-6xl">“{property.promise}”</p>
          <Link href="/book" className="btn btn-ivory mt-10">
            Book a stay
          </Link>
        </div>
      </section>

      {/* What the property says about itself */}
      <section className="shell py-24 sm:py-32" aria-labelledby="home-highlights">
        <h2 id="home-highlights" className="sr-only">
          What to expect
        </h2>
        <ol className="grid gap-14 md:grid-cols-3">
          {property.highlights.map((h, i) => (
            <li key={h.title}>
              <span className="eyebrow tick text-brass">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display text-3xl">{h.title}</h3>
              <p className="mt-3 text-muted">{h.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Coming soon: the villa */}
      <section className="on-dark bg-pine text-white" aria-labelledby="home-villa">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[24rem] lg:min-h-[42rem]">
            <Image
              src={anySample ? "/photos/sample/countryside-hills.jpg" : "/photos/countryside-walk.jpg"}
              alt={anySample ? "A farmhouse among cypress trees on a hill at sunrise" : "A man carrying a pail along a path through tall trees and wild grass"}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,5rem)] py-20 sm:py-28">
            <p className="eyebrow tick text-white/70">Coming soon</p>
            <h2 id="home-villa" className="display text-4xl sm:text-5xl">
              {property.villa.title}
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/80">{property.villa.body}</p>
            <dl className="mt-10 grid max-w-xl gap-x-6 border-t border-white/20 sm:grid-cols-3 sm:pt-6">
              {property.villa.facts.map((f) => (
                <div key={f.label} className="flex items-baseline justify-between gap-4 border-b border-white/20 py-3 sm:block sm:border-0 sm:py-0">
                  <dt className="eyebrow text-white/60">{f.label}</dt>
                  <dd className="display text-2xl sm:mt-2 sm:text-3xl">{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="shell grid gap-10 py-24 sm:py-32 lg:grid-cols-[1fr_2fr]" aria-labelledby="home-location">
        <p className="eyebrow tick text-brass">Location</p>
        <div>
          <h2 id="home-location" className="display text-4xl sm:text-6xl">
            Rome, and soon the countryside beyond it
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            The apartments are in the neighbourhoods El-Even calls Rome’s most exclusive. The villa will open in the Roman countryside.
          </p>
          {units.some((u) => u.location) ? (
            <ul className="mt-10 divide-y divide-stone border-y border-stone">
              {units
                .filter((u) => u.location)
                .map((u) => (
                  <li key={u.slug} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                    <span className="display text-2xl">{u.name}</span>
                    <span className="text-muted">{u.location!.neighbourhood}</span>
                  </li>
                ))}
            </ul>
          ) : null}
          <Link href="/location" className="link mt-8 inline-block font-semibold">
            Location and arrival
          </Link>
        </div>
      </section>

      {/* Direct path to booking */}
      <section className="bg-travertine">
        <div className="shell flex flex-col items-start gap-8 py-20 sm:flex-row sm:items-center sm:justify-between sm:py-24">
          <div>
            <h2 className="display text-4xl sm:text-5xl">Plan your stay</h2>
            <p className="mt-3 text-lg text-muted">Book directly with the property, or write to the team.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/book" className="btn btn-primary">
              Check availability
            </Link>
            <a href={`mailto:${property.contact.email}`} className="btn btn-outline">
              Email us
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
