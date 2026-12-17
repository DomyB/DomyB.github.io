import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { MapEmbed, directionsUrl } from "@/components/map-embed";
import { Photo, PreviewNotice } from "@/components/photo";
import { StayForm } from "@/components/stay-form";
import { StepInside } from "@/components/step-inside";
import { property } from "@/content/property";
import { findPublicUnit, specRows } from "@/content/units";
import { formatMoney, todayInRome } from "@/lib/dates";
import { getPublicUnit } from "@/lib/units";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const unit = findPublicUnit((await params).slug);
  if (!unit) return {};
  const cover = unit.images[unit.cover];
  return {
    title: unit.name,
    description: unit.summary,
    robots: unit.verified ? undefined : { index: false },
    openGraph: cover ? { images: [{ url: cover.src, width: cover.width, height: cover.height, alt: cover.alt }] } : undefined,
  };
}

export default async function ApartmentPage({ params }: Props) {
  const found = await getPublicUnit((await params).slug);
  if (!found) notFound();
  const { content: unit, ops, canBook } = found;
  const rows = specRows(unit, ops?.maxGuests);
  const bookHref = `/book?unit=${unit.slug}`;
  const enquireHref = `mailto:${property.contact.email}?subject=${encodeURIComponent(`Enquiry: ${unit.name}`)}`;

  return (
    <>
      {/* Name, key details and the booking action come first. Nothing animated stands in the way. */}
      <header>
        <div className="on-dark relative flex h-[68svh] min-h-[26rem] items-end bg-night text-white">
          <Photo image={unit.images[unit.cover]} sizes="100vw" preload className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/75" aria-hidden="true" />
          <div className="shell relative pb-10 sm:pb-14">
            <nav aria-label="Breadcrumb" className="text-sm text-white/80">
              <Link href="/apartments" className="hover:underline">
                Apartments
              </Link>{" "}
              / <span aria-current="page">{unit.name}</span>
            </nav>
            {unit.specs.neighbourhood ? <p className="eyebrow mt-6 text-white/85">{unit.specs.neighbourhood}</p> : null}
            <h1 className="display mt-2 text-5xl sm:text-8xl">{unit.name}</h1>
          </div>
        </div>

        <div className="border-b border-stone bg-paper">
          <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-6">
            {rows.length ? (
              <dl className="flex flex-wrap gap-x-10 gap-y-4">
                {rows
                  .filter((r) => ["Size", "Sleeps", "Bedrooms", "Bathrooms"].includes(r.label))
                  .map((r) => (
                    <div key={r.label}>
                      <dt className="eyebrow text-muted">{r.label}</dt>
                      <dd className="display mt-1 text-2xl">{r.value}</dd>
                    </div>
                  ))}
                {canBook && ops?.nightlyRateCents ? (
                  <div>
                    <dt className="eyebrow text-muted">Per night</dt>
                    <dd className="display mt-1 text-2xl">{formatMoney(ops.nightlyRateCents)}</dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <span />
            )}
            <div className="flex flex-wrap gap-3">
              {canBook ? (
                <a href="#book" className="btn btn-primary">
                  Book this apartment
                </a>
              ) : (
                <a href={enquireHref} className="btn btn-primary">
                  Enquire about this apartment
                </a>
              )}
              {unit.stepInside ? (
                <StepInside
                  unitName={unit.name}
                  endsOn={unit.stepInside.endsOn}
                  video={unit.stepInside.video}
                  bookHref={canBook ? bookHref : "/contact"}
                  frames={unit.stepInside.frames.map((f) => ({
                    src: unit.images[f.image].src,
                    alt: unit.images[f.image].alt,
                    caption: f.caption,
                    focus: unit.images[f.image].focus,
                  }))}
                />
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <div className="shell pb-10 pt-14 sm:pt-20">
        <p className="display max-w-4xl text-3xl leading-[1.2] sm:text-[2.6rem]">{unit.summary}</p>
        {!unit.verified ? (
          <div className="mt-8 max-w-3xl">
            <PreviewNotice>
              This apartment is a sample for demonstration. Its name, details, location and photographs are invented or stock, and do not describe a real El-Even apartment.
            </PreviewNotice>
          </div>
        ) : null}
      </div>

      <Gallery images={unit.images} unitName={unit.name} />

      <div className="shell grid gap-16 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <section aria-labelledby="about-unit">
            <h2 id="about-unit" className="eyebrow text-brass">
              The apartment
            </h2>
            <div className="mt-5 space-y-5 text-lg">
              {unit.description.map((p, i) => (
                <p key={i} className={i === 0 ? "" : "text-muted"}>
                  {p}
                </p>
              ))}
            </div>
          </section>

          <section className="mt-14" aria-labelledby="unit-specs">
            <h2 id="unit-specs" className="display text-3xl">
              In this apartment
            </h2>
            {rows.length || unit.amenities.length ? (
              <>
                <dl className="mt-5 divide-y divide-stone border-y border-stone">
                  {rows.map((r) => (
                    <div key={r.label} className="flex justify-between gap-6 py-3">
                      <dt className="text-muted">{r.label}</dt>
                      <dd className="text-right">{r.value}</dd>
                    </div>
                  ))}
                </dl>
                {unit.amenities.length ? (
                  <ul className="mt-6 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    {unit.amenities.map((a) => (
                      <li key={a} className="border-b border-stone py-2">
                        {a}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </>
            ) : (
              <p className="mt-4 text-muted">Specifications and amenities appear here once the property confirms them.</p>
            )}
          </section>

          {unit.location ? (
            <section className="mt-14" aria-labelledby="unit-location">
              <h2 id="unit-location" className="display text-3xl">
                Where it is
              </h2>
              <p className="mt-3 text-muted">
                {unit.location.address} · {unit.location.neighbourhood}
              </p>
              <MapEmbed lat={unit.location.lat} lon={unit.location.lon} label={`${unit.name}, ${unit.location.address}`} className="mt-5 h-80" />
              <a href={directionsUrl(unit.location.lat, unit.location.lon)} className="link mt-4 inline-block font-semibold" target="_blank" rel="noopener">
                Open directions in Maps
              </a>
            </section>
          ) : null}

          <section className="mt-14" aria-labelledby="with-every-stay">
            <h2 id="with-every-stay" className="display text-3xl">
              With every El-Even stay
            </h2>
            <ul className="mt-5 divide-y divide-stone border-y border-stone">
              <li className="py-3">A dedicated team from the moment you arrive</li>
              <li className="py-3">Personal service, for couples and families alike</li>
              <li className="py-3">Requests during your stay through your guest account</li>
            </ul>
          </section>
        </div>

        <aside id="book" className="scroll-mt-28 self-start bg-travertine p-6 sm:p-8 lg:sticky lg:top-28" aria-labelledby="book-title">
          <h2 id="book-title" className="display text-3xl">
            {canBook ? "Book this apartment" : "Enquire"}
          </h2>
          {canBook && ops ? (
            <>
              <p className="mt-2 text-muted">
                {formatMoney(ops.nightlyRateCents!)} per night
                {ops.minNights > 1 ? ` · minimum ${ops.minNights} nights` : ""} · up to {ops.maxGuests} guests
              </p>
              <div className="mt-6">
                <StayForm today={todayInRome()} unit={unit.slug} maxGuests={ops.maxGuests} layout="stack" />
              </div>
              <p className="mt-4 text-sm text-muted">You will see the total before entering any details. Booked directly with the property.</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-muted">Online booking is not open for this apartment yet. Write to the team with your dates.</p>
              <a href={enquireHref} className="btn btn-primary mt-6 w-full">
                Email {property.contact.email}
              </a>
            </>
          )}
        </aside>
      </div>

      {/* Phone: the booking action stays within thumb reach. */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-stone bg-paper px-5 py-3 lg:hidden">
        <p className="min-w-0 truncate font-semibold">{unit.name}</p>
        <a href={canBook ? "#book" : enquireHref} className="btn btn-primary btn-sm shrink-0">
          {canBook ? "Book" : "Enquire"}
        </a>
      </div>
      <div className="h-16 lg:hidden" aria-hidden="true" />
    </>
  );
}
