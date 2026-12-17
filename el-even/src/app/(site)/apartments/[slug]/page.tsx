import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { PlaceholderTag, PreviewNotice } from "@/components/photo";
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
  const cover = unit.images.find((i) => !i.placeholder);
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
      <header className="shell pb-10 pt-10 sm:pt-14">
        <nav aria-label="Breadcrumb" className="text-sm text-muted">
          <Link href="/apartments" className="hover:underline">
            Apartments
          </Link>{" "}
          / <span aria-current="page">{unit.name}</span>
        </nav>
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:items-end">
          <div>
            {!unit.verified ? <PlaceholderTag className="mb-4" /> : null}
            <h1 className="display text-5xl sm:text-7xl">{unit.name}</h1>
            <p className="mt-4 max-w-2xl text-lg text-muted">{unit.summary}</p>
          </div>
          <div className="lg:text-right">
            {canBook && ops?.nightlyRateCents ? (
              <p>
                <span className="display text-4xl">{formatMoney(ops.nightlyRateCents)}</span> <span className="text-muted">per night</span>
              </p>
            ) : null}
            <div className="mt-4 flex flex-wrap gap-3 lg:justify-end">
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
                    placeholder: unit.images[f.image].placeholder,
                  }))}
                />
              ) : null}
            </div>
          </div>
        </div>
        {rows.length ? (
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-y border-stone py-5">
            {rows.slice(0, 5).map((r) => (
              <div key={r.label}>
                <dt className="eyebrow text-muted">{r.label}</dt>
                <dd className="mt-1 text-lg">{r.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
        {!unit.verified ? (
          <div className="mt-8">
            <PreviewNotice>
              This page is a placeholder. The images are labelled stand-ins, not photographs, and no specification is shown because none has been confirmed by the property.
            </PreviewNotice>
          </div>
        ) : null}
      </header>

      <Gallery images={unit.images} unitName={unit.name} />

      <div className="shell grid gap-16 py-16 sm:py-24 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <section aria-labelledby="about-unit">
            <h2 id="about-unit" className="eyebrow text-rosso">
              The apartment
            </h2>
            <div className="mt-5 space-y-5 text-lg">
              {unit.description.map((p, i) => (
                <p key={i} className={i === 0 ? "display text-2xl leading-snug sm:text-3xl" : "text-muted"}>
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
