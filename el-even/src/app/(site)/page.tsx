import Image from "next/image";
import Link from "next/link";
import { Photo, PlaceholderTag, PreviewNotice } from "@/components/photo";
import { property } from "@/content/property";
import { publicUnits } from "@/content/units";

export default function HomePage() {
  const units = publicUnits();
  const anyPlaceholder = units.some((u) => !u.verified);

  return (
    <>
      {/* Opening image: the property's own photograph of the Trevi Fountain. */}
      <section className="on-dark relative flex min-h-[38rem] h-[100svh] items-end bg-night text-white">
        <Image
          src="/photos/rome-trevi-fountain.jpg"
          alt="The Trevi Fountain in Rome, lit at night"
          fill
          preload
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/75" aria-hidden="true" />
        <div className="shell relative pb-14 sm:pb-20">
          <p className="eyebrow rise text-white/85">Apartments in Rome</p>
          <h1 className="display rise mt-4 max-w-4xl text-[clamp(2.9rem,8vw,6.5rem)]" style={{ animationDelay: "120ms" }}>
            Unusual hospitality in Rome
          </h1>
          <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
            <Link href="/apartments" className="btn btn-light">
              The apartments
            </Link>
            <Link href="/book" className="btn btn-primary">
              Book a stay
            </Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_2fr]">
        <p className="eyebrow text-rosso">{property.promise}</p>
        <div>
          <p className="display text-3xl leading-[1.2] sm:text-[2.6rem]">{property.introduction[0]}</p>
          <p className="mt-8 max-w-2xl text-lg text-muted">{property.introduction[1]}</p>
          <Link href="/about" className="link mt-8 inline-block font-semibold">
            About El-Even
          </Link>
        </div>
      </section>

      {/* Apartments */}
      <section className="bg-travertine py-20 sm:py-28" aria-labelledby="home-apartments">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-rosso">The collection</p>
              <h2 id="home-apartments" className="display mt-4 text-4xl sm:text-6xl">
                Apartments
              </h2>
            </div>
            {units.length ? (
              <Link href="/apartments" className="btn btn-outline">
                Compare all
              </Link>
            ) : null}
          </div>

          {anyPlaceholder ? (
            <div className="mt-8">
              <PreviewNotice>
                El-Even has not yet published its individual apartments. The entries below are placeholders used to build and test the site; they do not describe real units.
              </PreviewNotice>
            </div>
          ) : null}

          {units.length ? (
            <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
              {units.slice(0, 6).map((unit) => (
                <li key={unit.slug}>
                  <Link href={`/apartments/${unit.slug}`} className="group block">
                    <div className="relative overflow-hidden">
                      <Photo
                        image={unit.images[0]}
                        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 45vw, 92vw"
                        className="aspect-[4/5] h-auto w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
                      />
                      {!unit.verified ? <PlaceholderTag className="absolute left-3 top-3" /> : null}
                    </div>
                    <h3 className="display mt-5 text-3xl">{unit.name}</h3>
                    <p className="mt-2 text-muted">{unit.summary}</p>
                    <span className="eyebrow mt-4 inline-block border-b border-ink pb-1 group-hover:border-rosso group-hover:text-rosso">View apartment</span>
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
        </div>
      </section>

      {/* What the property says about itself */}
      <section className="shell py-20 sm:py-28" aria-labelledby="home-highlights">
        <h2 id="home-highlights" className="sr-only">
          What to expect
        </h2>
        <ol className="grid gap-12 md:grid-cols-3">
          {property.highlights.map((h, i) => (
            <li key={h.title} className="rule pt-6">
              <span className="eyebrow text-rosso">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="display mt-3 text-3xl">{h.title}</h3>
              <p className="mt-3 text-muted">{h.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Coming soon: the villa */}
      <section className="on-dark bg-pine text-white" aria-labelledby="home-villa">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[22rem] lg:min-h-[38rem]">
            <Image src="/photos/countryside-walk.jpg" alt="A man carrying a pail along a path through tall trees and wild grass" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,5rem)] py-16 sm:py-24">
            <p className="eyebrow text-white/70">Coming soon</p>
            <h2 id="home-villa" className="display mt-4 text-4xl sm:text-5xl">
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
      <section className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_2fr]" aria-labelledby="home-location">
        <p className="eyebrow text-rosso">Location</p>
        <div>
          <h2 id="home-location" className="display text-4xl sm:text-6xl">
            Rome, and soon the countryside beyond it
          </h2>
          <p className="mt-6 max-w-2xl text-lg text-muted">
            The apartments are in the neighbourhoods El-Even calls Rome’s most exclusive. The villa will open in the Roman countryside.
          </p>
          <Link href="/location" className="link mt-8 inline-block font-semibold">
            Location and arrival
          </Link>
        </div>
      </section>

      {/* Direct path to booking */}
      <section className="bg-travertine">
        <div className="shell flex flex-col items-start gap-8 py-16 sm:flex-row sm:items-center sm:justify-between sm:py-20">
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
