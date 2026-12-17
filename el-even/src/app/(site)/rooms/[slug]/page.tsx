import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { Photo, PreviewNotice } from "@/components/photo";
import { StayForm } from "@/components/stay-form";
import { StepInside } from "@/components/step-inside";
import { publicHouse } from "@/content/house";
import { property } from "@/content/property";
import { findPublicUnit, neighbours, specRows } from "@/content/units";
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

export default async function RoomPage({ params }: Props) {
  const found = await getPublicUnit((await params).slug);
  if (!found) notFound();
  const { content: unit, ops, canBook } = found;
  const house = publicHouse();
  const rows = specRows(unit, ops?.maxGuests);
  const bookHref = `/book?unit=${unit.slug}`;
  const enquireHref = `mailto:${property.contact.email}?subject=${encodeURIComponent(`Enquiry: ${unit.name}`)}`;
  const around = neighbours(unit.slug);
  const aside = unit.images.find((img, n) => n !== unit.cover && img.role !== "doorway" && img.height > img.width) ?? unit.images.find((img, n) => n !== unit.cover && img.role !== "doorway");

  return (
    <>
      {/* Name, key details and the booking action come first. Nothing animated stands in the way. */}
      <header>
        <div className="on-dark relative flex h-[86svh] min-h-[30rem] items-end overflow-hidden bg-night text-white">
          <div className="hero-sink absolute inset-0">
            <Photo image={unit.images[unit.cover]} sizes="100vw" preload className="slow-zoom h-full w-full object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" aria-hidden="true" />
          <div className="shell relative pb-12 sm:pb-16">
            <nav aria-label="Breadcrumb" className="eyebrow rise text-white/75">
              <Link href="/rooms" className="hover:text-white hover:underline">
                Rooms
              </Link>{" "}
              / <span aria-current="page">{unit.name}</span>
            </nav>
            <p className="eyebrow rise mt-8 flex items-center gap-4 text-white/85" style={{ animationDelay: "150ms" }}>
              <span className="numeral normal-case">{unit.numeral}</span>
              <span className="h-px w-10 bg-white/50" aria-hidden="true" />
              {unit.specs.floor ?? "The house"}
            </p>
            <h1 className="display mt-3 text-[clamp(3.25rem,10vw,9rem)] leading-[0.95]">
              <span className="line-mask">
                <span style={{ "--d": "200ms" } as React.CSSProperties}>{unit.name}</span>
              </span>
            </h1>
            <p className="accent rise mt-3 text-2xl text-white/85 sm:text-3xl" style={{ animationDelay: "500ms" }}>
              {unit.mood}
            </p>
          </div>
        </div>

        <div className="border-b border-stone bg-paper">
          <div className="shell flex flex-wrap items-center justify-between gap-x-10 gap-y-6 py-6">
            {rows.length ? (
              <dl className="flex flex-wrap gap-x-10 gap-y-4">
                {rows
                  .filter((r) => ["Size", "Sleeps", "Beds"].includes(r.label))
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
                  Book this room
                </a>
              ) : (
                <a href={enquireHref} className="btn btn-primary">
                  Enquire about this room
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

      {/* The room in a few lines, beside one more photograph. */}
      <section className="shell grid gap-12 py-20 sm:py-32 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7">
          <p className="eyebrow text-brass" data-reveal="fade">
            The room
          </p>
          <p className="display mt-6 text-3xl leading-[1.18] sm:text-[2.75rem]" data-reveal>
            {unit.summary}
          </p>
          <div className="mt-8 max-w-xl space-y-5 text-lg text-muted" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
            {unit.description.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {!unit.verified ? (
            <div className="mt-10 max-w-xl">
              <PreviewNotice>This room is a sample for demonstration. Its name, details and photographs are invented or stock, and do not describe a real El-Even room.</PreviewNotice>
            </div>
          ) : null}
        </div>
        {aside ? (
          <div className="overflow-hidden lg:col-span-4 lg:col-start-9" data-reveal="shutter">
            <Photo image={aside} sizes="(min-width: 1024px) 30vw, 92vw" className="drift aspect-[4/5] h-auto w-full object-cover" />
          </div>
        ) : null}
      </section>

      <Gallery images={unit.images} unitName={unit.name} />

      <div className="shell grid gap-16 py-20 sm:py-28 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <section aria-labelledby="unit-specs">
            <p className="eyebrow text-brass">Details</p>
            <h2 id="unit-specs" className="display mt-4 text-4xl sm:text-5xl">
              In this room
            </h2>
            {rows.length || unit.amenities.length ? (
              <>
                <dl className="mt-8 divide-y divide-stone border-y border-stone">
                  {rows.map((r) => (
                    <div key={r.label} className="flex justify-between gap-6 py-3.5">
                      <dt className="text-muted">{r.label}</dt>
                      <dd className="text-right">{r.value}</dd>
                    </div>
                  ))}
                </dl>
                {unit.amenities.length ? (
                  <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
                    {unit.amenities.map((a) => (
                      <li key={a} className="flex items-center gap-3 border-b border-stone py-3">
                        <span className="size-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />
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

          <section className="mt-16" aria-labelledby="with-every-stay">
            <p className="eyebrow text-brass">The house</p>
            <h2 id="with-every-stay" className="display mt-4 text-4xl sm:text-5xl">
              Beyond your door
            </h2>
            <ul className="mt-8 divide-y divide-stone border-y border-stone">
              {house
                ? house.story.shared.map((s) => (
                    <li key={s.name} className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
                      <span className="display text-xl">{s.name}</span>
                      <span className="text-muted">{s.body}</span>
                    </li>
                  ))
                : null}
              <li className="grid gap-1 py-4 sm:grid-cols-[12rem_1fr]">
                <span className="display text-xl">The team</span>
                <span className="text-muted">A dedicated team from the moment you arrive, and requests during your stay through your guest account.</span>
              </li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <Link href="/about" className="link-draw eyebrow">
                The house
              </Link>
              <Link href="/location" className="link-draw eyebrow">
                {house ? `${house.address.street}, ${house.address.neighbourhood}` : "Location"}
              </Link>
            </div>
          </section>
        </div>

        <aside id="book" className="scroll-mt-28 self-start border border-stone bg-white/60 lg:sticky lg:top-28" aria-labelledby="book-title">
          <div className="border-b border-stone bg-travertine px-6 py-5 sm:px-8">
            <p className="eyebrow text-brass">{canBook ? "Reserve" : "Enquire"}</p>
            <h2 id="book-title" className="display mt-2 text-3xl">
              {unit.name}
            </h2>
            {canBook && ops ? (
              <p className="mt-1 text-muted">
                <span className="display text-2xl text-ink">{formatMoney(ops.nightlyRateCents!)}</span> per night
                {ops.minNights > 1 ? ` · minimum ${ops.minNights} nights` : ""} · up to {ops.maxGuests} {ops.maxGuests === 1 ? "guest" : "guests"}
              </p>
            ) : null}
          </div>
          <div className="p-6 sm:p-8">
            {canBook && ops ? (
              <>
                <StayForm today={todayInRome()} unit={unit.slug} maxGuests={ops.maxGuests} nightlyRateCents={ops.nightlyRateCents} layout="stack" />
                <ul className="mt-6 space-y-2 border-t border-stone pt-5 text-sm text-muted">
                  <li>You see the total before entering any details.</li>
                  <li>Booked directly with the house, no agency in between.</li>
                </ul>
              </>
            ) : (
              <>
                <p className="text-muted">Online booking is not open for this room yet. Write to the team with your dates.</p>
                <a href={enquireHref} className="btn btn-primary mt-6 w-full">
                  Email {property.contact.email}
                </a>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* Next door */}
      {around ? (
        <nav aria-label="Other rooms" className="on-dark grid bg-night text-white sm:grid-cols-2">
          {[
            { label: "Previous room", unit: around.previous },
            { label: "Next room", unit: around.next },
          ].map(({ label, unit: other }, i) => (
            <Link key={label} href={`/rooms/${other.slug}`} className={`group relative flex min-h-[18rem] items-end overflow-hidden p-8 sm:min-h-[24rem] sm:p-12 ${i ? "sm:justify-end sm:text-right" : ""}`}>
              <Photo image={other.images[other.cover]} sizes="(min-width: 640px) 50vw, 100vw" className="absolute inset-0 h-full w-full object-cover opacity-45 transition-[opacity,transform] duration-[1400ms] ease-out group-hover:scale-[1.04] group-hover:opacity-70" />
              <span className="relative">
                <span className="eyebrow text-white/70">{label}</span>
                <span className="display mt-2 block text-4xl sm:text-5xl">
                  <span className="numeral mr-3 text-2xl text-white/70">{other.numeral}</span>
                  {other.name}
                </span>
              </span>
            </Link>
          ))}
        </nav>
      ) : null}

      {/* Phone: the booking action stays within thumb reach. */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-stone bg-paper px-5 py-3 lg:hidden">
        <p className="min-w-0 truncate">
          <span className="display text-lg">{unit.name}</span>
          {canBook && ops?.nightlyRateCents ? <span className="ml-2 text-sm text-muted">{formatMoney(ops.nightlyRateCents)} / night</span> : null}
        </p>
        <a href={canBook ? "#book" : enquireHref} className="btn btn-primary btn-sm shrink-0">
          {canBook ? "Book" : "Enquire"}
        </a>
      </div>
      <div className="h-16 bg-night lg:hidden" aria-hidden="true" />
    </>
  );
}
