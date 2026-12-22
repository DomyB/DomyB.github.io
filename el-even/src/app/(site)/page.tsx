import Image from "next/image";
import Link from "next/link";
import { ChapterNav, type Chapter } from "@/components/chapter-nav";
import { DayStory } from "@/components/day-story";
import { DoorPlate } from "@/components/door-plate";
import { HouseExplorer } from "@/components/house-explorer";
import type { TourStop } from "@/components/house-tour";
import { PreviewNotice } from "@/components/sample";
import { ScrollText } from "@/components/scroll-text";
import { StayForm } from "@/components/stay-form";
import { formatDistance, nearbyPlaces, publicHouse, type HouseImage } from "@/content/house";
import { localizeHouse, localizeProperty } from "@/content/localize";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { todayInRome } from "@/lib/dates";
import { listPublicUnits } from "@/lib/units";

export const dynamic = "force-dynamic"; // rates and the earliest bookable day come from the database and the clock

function ChapterMark({ numeral, children }: { numeral: string; children: React.ReactNode }) {
  return (
    <p className="kicker" data-reveal="fade">
      {numeral}. {children}
    </p>
  );
}

const TITLE = "display mt-3 text-[2.5rem] leading-[1.06] sm:mt-5 sm:text-6xl";

/** A heading whose <accent>…</accent> part is set in the italic. Kept for the first and the last heading; the others are set plain. */
const accented = (template: string) => rich(template, { accent: (c) => <span className="accent">{c}</span> });
const plain = (template: string) => rich(template, { accent: (c) => c });

export default async function HomePage() {
  const { locale, m, f } = await getI18n();
  const t = m.home;
  const original = publicHouse();
  const house = original ? localizeHouse(original, locale) : null;
  const property = localizeProperty(locale);
  const units = await listPublicUnits(locale);
  const today = todayInRome();
  const anySample = units.some((u) => !u.content.verified) || Boolean(house && !house.verified);
  const canBook = units.some((u) => u.canBook);
  const roomCount = t.roomNumbers[units.length] ?? f.number(units.length);

  const chapters: Chapter[] = house
    ? [
        { id: "the-door", numeral: "I", label: t.chapters.door },
        { id: "the-house", numeral: "II", label: t.chapters.house },
        { id: "a-day", numeral: "III", label: t.chapters.day },
        { id: "the-streets", numeral: "IV", label: t.chapters.streets },
        { id: "next-chapter", numeral: "V", label: t.chapters.next },
      ]
    : [];

  /* The stops of the visit: the rooms, from the ground up, and the rooms everyone shares. */
  const visit: TourStop[] = units.map(({ content: u, ops, canBook: open }) => ({
    id: u.slug,
    name: u.name,
    numeral: u.numeral,
    level: u.level,
    mood: u.mood,
    summary: u.summary,
    floor: u.specs.floor,
    facts: [u.specs.sleeps ? f.plural(u.specs.sleeps, t.rooms.sleeps) : null, u.specs.sizeSqm ? fmt(t.rooms.size, { n: f.number(u.specs.sizeSqm) }) : null].filter((fact): fact is string => Boolean(fact)),
    rate: open && ops?.nightlyRateCents ? fmt(m.client.explorer.perNight, { rate: f.money(ops.nightlyRateCents) }) : null,
    href: `/rooms/${u.slug}`,
    hrefLabel: m.client.explorer.see,
    bookHref: open ? `/book?unit=${u.slug}` : null,
    photos: u.tour.map(({ image, line }) => ({ ...u.images[image], line })),
  }));
  const shared: TourStop | null = house
    ? {
        id: "shared",
        name: house.name,
        numeral: "",
        level: 0,
        mood: "",
        summary: "",
        floor: m.client.explorer.shared,
        facts: [],
        rate: null,
        href: "/about",
        hrefLabel: t.door.storyLink,
        bookHref: null,
        // From the front door inwards.
        photos: (["hall", "salon", "table"] as const).flatMap((at) => house.story.shared.filter((s) => s.image === at).map((s) => ({ ...house.images[at], title: s.name, line: s.body }))),
      }
    : null;

  const opening: HouseImage = house?.images.opening ?? { src: "/photos/rome-trevi-fountain.jpg", alt: t.hero.fallbackImageAlt, width: 2560, height: 1106 };

  return (
    <>
      {chapters.length ? <ChapterNav chapters={chapters} /> : null}

      {/* Opening: the city, then the door draws open on it. */}
      <section className={`on-dark relative flex min-h-[40rem] items-end overflow-hidden bg-night text-white ${canBook ? "h-[100svh] lg:h-[90svh]" : "h-[100svh]"}`}>
        <div className="door-open absolute inset-0">
          <div className="hero-sink absolute inset-0">
            <Image src={opening.src} alt={opening.alt} fill preload sizes="100vw" className="slow-zoom object-cover" style={{ objectPosition: opening.focus }} />
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 via-45% to-black/75" aria-hidden="true" />
        </div>
        <div className={`shell hero-fade relative ${canBook ? "pb-40 sm:pb-48" : "pb-20"}`}>
          <p className="rise text-white/85" style={{ animationDelay: "900ms" }}>
            {t.hero.eyebrow}
          </p>
          <h1 className="display mt-3 text-[clamp(2.9rem,8vw,7.25rem)] leading-[1]">
            <span className="line-mask">
              <span style={{ "--d": "500ms" } as React.CSSProperties}>{t.hero.line1}</span>
            </span>
            <span className="line-mask">
              <span style={{ "--d": "650ms" } as React.CSSProperties}>{accented(t.hero.line2)}</span>
            </span>
          </h1>
          <div className="rise mt-8 flex flex-wrap items-end justify-between gap-6" style={{ animationDelay: "1100ms" }}>
            <p className="max-w-md text-lg text-white/85">
              {house ? f.plural(units.length, t.hero.lead, { count: roomCount.toLowerCase() }) : `${property.promise}.`}
            </p>
            {house ? (
              <a href="#the-house" className="btn btn-light sm:hidden">
                {t.hero.enter}
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* Booking is one step from the first screen. */}
      {canBook ? (
        <section className="shell relative z-10 -mt-20 sm:-mt-24" aria-labelledby="home-book">
          <div className="bg-paper px-5 pb-6 pt-5 shadow-[0_30px_70px_-40px_rgb(26_24_21/0.45)] sm:px-10 sm:pb-9 sm:pt-7">
            <div className="mb-2 flex items-baseline justify-between gap-6 sm:mb-6">
              <h2 id="home-book" className="display text-2xl">
                {t.book.heading}
              </h2>
              <p className="hidden text-muted sm:block">{t.book.direct}</p>
            </div>
            <StayForm today={today} />
          </div>
        </section>
      ) : null}

      {/* Prologue */}
      <section id="prologue" className="shell scroll-mt-24 py-20 sm:py-40">
        <p className="kicker text-center" data-reveal="fade">
          {t.prologue}
        </p>
        <ScrollText text={house ? house.story.prologue : property.introduction[0]} className="display mx-auto mt-7 max-w-4xl text-center text-[clamp(1.75rem,3.4vw,3rem)] leading-[1.28]" />
        <p className="mx-auto mt-12 max-w-xl text-center text-lg text-muted" data-reveal>
          {property.promise}. {property.introduction[1]}
        </p>
      </section>

      {house ? (
        <>
          {/* I. The door: pressed, it opens on the hall */}
          <section id="the-door" className="on-dark scroll-mt-0 overflow-hidden bg-pine text-white" aria-labelledby="ch-door">
            <div className="shell grid gap-9 py-16 sm:py-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:grid-rows-[1fr_auto] lg:gap-x-24">
              <div className="lg:col-start-2 lg:self-end">
                <ChapterMark numeral="I">
                  {t.chapters.door}
                </ChapterMark>
                <h2 id="ch-door" className={TITLE} data-reveal>
                  {house.story.door.title.join(" ")}
                </h2>
              </div>
              <div className="relative mx-auto w-full max-w-md lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center">
                <DoorPlate facade={house.images.facade} hall={house.images.hall} next="#the-house" />
              </div>
              <div className="lg:col-start-2 lg:self-start">
                <div className="max-w-xl space-y-5 text-lg text-white/80" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {house.story.door.body.map((p, i) => (
                    <p key={p} className={i ? "hidden sm:block" : ""}>
                      {p}
                    </p>
                  ))}
                </div>
                <p className="mt-7 sm:mt-10" data-reveal style={{ "--d": "220ms" } as React.CSSProperties}>
                  <Link href="/about" className="link-draw">
                    {t.door.storyLink}
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {/* II. The house: it opens, floor by floor, and every room can be walked into */}
          <section id="the-house" className="scroll-mt-0 py-16 sm:py-32" aria-labelledby="ch-house">
            <div className="shell">
              <div className="grid gap-5 sm:gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-end">
                <div>
                  <ChapterMark numeral="II">{t.chapters.house}</ChapterMark>
                  <h2 id="ch-house" className={TITLE} data-reveal>
                    {plain(t.house.title)}
                  </h2>
                </div>
                <p className="max-w-xl text-lg text-muted lg:justify-self-end" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {fmt(t.rooms.lead, { body: house.story.rooms.body })}
                </p>
              </div>
              <div className="mt-9 sm:mt-16">{shared ? <HouseExplorer rooms={visit} shared={shared} /> : null}</div>
              <p className="mt-10 text-center md:mt-16 md:text-left">
                <Link href="/rooms" className="link-draw">
                  {t.rooms.allLink}
                </Link>
              </p>
            </div>
          </section>

          {/* III. A day here */}
          <section id="a-day" aria-labelledby="ch-day">
            <div className="shell pb-9 pt-4 sm:pb-14 sm:pt-8">
              <ChapterMark numeral="III">{t.chapters.day}</ChapterMark>
              <h2 id="ch-day" className={TITLE} data-reveal>
                {plain(t.day.title)}
              </h2>
            </div>
            <DayStory steps={house.story.day} />
          </section>

          {/* IV. The streets around it */}
          <section id="the-streets" className="shell py-16 sm:py-32" aria-labelledby="ch-streets">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-24">
              <div className="relative hidden overflow-hidden lg:block" data-reveal="shutter">
                <Image src={house.images.street.src} alt={house.images.street.alt} fill sizes="45vw" className="drift object-cover" style={{ objectPosition: house.images.street.focus }} />
              </div>
              <div>
                <ChapterMark numeral="IV">{t.chapters.streets}</ChapterMark>
                <h2 id="ch-streets" className={TITLE} data-reveal>
                  {plain(fmt(t.streets.title, { place: house.address.neighbourhood }))}
                </h2>
                <p className="mt-6 max-w-xl text-lg text-muted" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {fmt(t.streets.lead, { street: house.address.street })}
                </p>
                <div className="relative mt-9 aspect-[3/2] overflow-hidden lg:hidden" data-reveal="shutter">
                  <Image src={house.images.street.src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: house.images.street.focus }} />
                </div>
                <ol className="mt-6 lg:mt-12" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
                  {nearbyPlaces(house)
                    .slice(0, 5)
                    .map((p) => (
                      <li key={p.name} className="flex items-baseline justify-between gap-6 border-b border-stone py-4">
                        <span>
                          <span className="display block text-[1.35rem] leading-tight">{p.name}</span>
                          <span className="text-[0.9375rem] text-muted">{p.kind}</span>
                        </span>
                        <span className="shrink-0 whitespace-nowrap tabular-nums">{formatDistance(p.km, f)}</span>
                      </li>
                    ))}
                </ol>
                <p className="mt-9" data-reveal style={{ "--d": "260ms" } as React.CSSProperties}>
                  <Link href="/location" className="link-draw">
                    {t.streets.mapLink}
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </>
      ) : (
        /* Without a published house the page keeps to what the property has confirmed. */
        <section className="bg-travertine py-24 sm:py-32" aria-labelledby="home-highlights">
          <div className="shell">
            <h2 id="home-highlights" className="sr-only">
              {t.fallback.heading}
            </h2>
            <ol className="grid gap-14 md:grid-cols-3">
              {property.highlights.map((h, i) => (
                <li key={h.title} data-reveal style={{ "--d": `${i * 120}ms` } as React.CSSProperties}>
                  <h3 className="display text-3xl">{h.title}</h3>
                  <p className="mt-3 text-muted">{h.body}</p>
                </li>
              ))}
            </ol>
            <div className="mt-16 max-w-2xl" data-reveal>
              <p className="display text-2xl sm:text-3xl">{t.fallback.notListed}</p>
              <p className="mt-4 text-lg text-muted">{t.fallback.write}</p>
              <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(t.fallback.enquirySubject)}`} className="btn btn-primary mt-8">
                {t.fallback.enquire}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* V. What comes next: the villa */}
      <section id="next-chapter" className="bg-travertine" aria-labelledby="home-villa">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[19rem] overflow-hidden sm:min-h-[26rem] lg:min-h-[42rem]" data-reveal="shutter">
            <Image
              src={house ? house.images.villa.src : "/photos/countryside-walk.jpg"}
              alt={house ? house.images.villa.alt : t.villa.fallbackImageAlt}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="drift object-cover"
              style={{ objectPosition: house?.images.villa.focus }}
            />
          </div>
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,5rem)] py-14 sm:py-28">
            <ChapterMark numeral="V">
              {t.villa.mark}
            </ChapterMark>
            <h2 id="home-villa" className={TITLE} data-reveal>
              {plain(t.villa.title)}
            </h2>
            <p className="mt-6 max-w-xl text-lg text-muted" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
              {property.villa.body}
            </p>
            <dl className="mt-10 grid max-w-xl gap-x-6 border-t border-ink/20 sm:grid-cols-3 sm:pt-6" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
              {property.villa.facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-4 border-b border-ink/20 py-3 sm:block sm:border-0 sm:py-0">
                  <dt className="text-[0.9375rem] text-muted">{fact.label}</dt>
                  <dd className="display text-[1.35rem] sm:mt-1 sm:text-2xl">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* The last page is the guest's own. */}
      <section className="shell py-20 text-center sm:py-40" aria-labelledby="home-close">
        <p className="kicker" data-reveal="fade">
          {t.close.mark}
        </p>
        <h2 id="home-close" className="display mx-auto mt-5 max-w-4xl text-[2.75rem] leading-[1.06] sm:text-7xl" data-reveal>
          {accented(t.close.title)}
        </h2>
        <p className="mx-auto mt-8 max-w-lg text-lg text-muted" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
          {canBook ? t.close.canBook : t.close.cannotBook}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-5" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
          {canBook ? (
            <Link href="/book" className="btn btn-primary">
              {t.close.reserve}
            </Link>
          ) : null}
          <a href={`mailto:${property.contact.email}`} className="link-draw">
            {t.close.write}
          </a>
        </div>
        {anySample ? (
          <div className="mx-auto mt-20 max-w-2xl text-left">
            <PreviewNotice>{t.close.sample}</PreviewNotice>
          </div>
        ) : null}
      </section>
    </>
  );
}
