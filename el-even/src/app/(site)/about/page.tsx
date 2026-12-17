import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { property } from "@/content/property";

export const metadata: Metadata = {
  title: "About",
  description: "El-Even: Italian authenticity with style. Apartments in Rome, and a villa in the Roman countryside on its way.",
};

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About El-Even" title={property.promise} />
      <div className="relative h-[46vh] min-h-[18rem] w-full">
        <Image src="/photos/rome-trevi-fountain.jpg" alt="Sculptures and travertine facade of the Trevi Fountain in Rome at night" fill sizes="100vw" preload className="object-cover" />
      </div>

      <section className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_2fr]">
        <h2 className="eyebrow text-brass">The idea</h2>
        <div className="max-w-2xl space-y-6 text-lg">
          <p className="display text-3xl leading-snug sm:text-4xl">{property.tagline}.</p>
          {property.introduction.map((p) => (
            <p key={p} className="text-muted">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="bg-travertine py-20 sm:py-28">
        <div className="shell">
          <h2 className="display max-w-3xl text-4xl sm:text-5xl">What El-Even promises</h2>
          <ol className="mt-12 grid gap-12 md:grid-cols-3">
            {property.highlights.map((h, i) => (
              <li key={h.title} className="border-t border-ink pt-6">
                <span className="eyebrow text-brass">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-3 text-3xl">{h.title}</h3>
                <p className="mt-3 text-muted">{h.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="shell grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_2fr]" aria-labelledby="about-villa">
        <p className="eyebrow text-brass">Coming soon</p>
        <div className="max-w-2xl">
          <h2 id="about-villa" className="display text-4xl sm:text-5xl">
            {property.villa.title}
          </h2>
          <p className="mt-6 text-lg text-muted">{property.villa.body}</p>
          <dl className="mt-8 divide-y divide-stone border-y border-stone">
            {property.villa.facts.map((f) => (
              <div key={f.label} className="flex justify-between gap-6 py-3">
                <dt className="text-muted">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-6 py-3">
              <dt className="text-muted">Also planned</dt>
              <dd className="text-right">{property.villa.alsoPromised.join(" · ")}</dd>
            </div>
          </dl>
          <p className="mt-6 text-muted">An opening date has not been announced. The villa cannot be booked yet.</p>
        </div>
      </section>

      <section className="on-dark bg-night text-white">
        <div className="shell flex flex-col items-start gap-6 py-16 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="display text-3xl sm:text-4xl">Hospitality here is personal. So is getting in touch.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-light">
              Contact the team
            </Link>
            <Link href="/book" className="btn btn-primary">
              Book a stay
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
