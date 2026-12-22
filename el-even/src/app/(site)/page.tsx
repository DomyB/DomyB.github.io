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

function ChapterMark({ numeral, children, dark = false }: { numeral: string; children: React.ReactNode; dark?: boolean }) {
  return (
    <p className={`eyebrow flex items-center gap-4 ${dark ? "text-white/70" : "text-brass"}`} data-reveal="fade">
      <span className="numeral normal-case">{numeral}</span>
      <span className={`h-px w-10 ${dark ? "bg-white/40" : "bg-brass"}`} aria-hidden="true" />
      {children}
    </p>
  );
}

function Plate({ image, sizes, className = "", drift = false, delay = 0 }: { image: HouseImage; sizes: string; className?: string; drift?: boolean; delay?: number }) {
  return (
    <div className={`relative overflow-hidden ${className}`} data-reveal="shutter" style={{ "--d": `${delay}ms` } as React.CSSProperties}>
      <Image src={image.src} alt={image.alt} fill sizes={sizes} className={`object-cover ${drift ? "drift" : ""}`} style={{ objectPosition: image.focus }} />
    </div>
  );
}

/** A heading whose <accent>…</accent> part is set in the italic accent. */
const accented = (template: string, className: string) => rich(template, { accent: (c) => <span className={className}>{c}</span> });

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
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/75" aria-hidden="true" />
        </div>
        <div className={`shell hero-fade relative ${canBook ? "pb-40 sm:pb-48" : "pb-20"}`}>
          <p className="eyebrow rise text-white/80" style={{ animationDelay: "900ms" }}>
            {t.hero.eyebrow}
          </p>
          <h1 className="display mt-4 text-[clamp(3rem,9.5vw,8.5rem)] leading-[0.98]">
            <span className="line-mask">
              <span style={{ "--d": "500ms" } as React.CSSProperties}>{t.hero.line1}</span>
            </span>
            <span className="line-mask">
              <span style={{ "--d": "650ms" } as React.CSSProperties}>{accented(t.hero.line2, "accent")}</span>
            </span>
          </h1>
          <div className="rise mt-8 flex flex-wrap items-end justify-between gap-6" style={{ animationDelay: "1100ms" }}>
            <p className="max-w-md text-lg text-white/85">
              {house ? f.plural(units.length, t.hero.lead, { count: roomCount.toLowerCase() }) : `${property.promise}.`}
            </p>
            {house ? (
              <>
                <a href="#the-house" className="btn btn-light w-full backdrop-blur-[2px] sm:hidden">
                  {t.hero.enter}
                </a>
                <a href="#prologue" className="cue eyebrow hidden text-center text-white/80 hover:text-white sm:block">
                  {t.hero.cue}
                </a>
              </>
            ) : null}
          </div>
        </div>
      </section>

      {/* Booking is one step from the first screen. */}
      {canBook ? (
        <section className="shell relative z-10 -mt-20 sm:-mt-24" aria-labelledby="home-book">
          <div className="border border-stone bg-paper p-5 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)] sm:p-8">
            <h2 id="home-book" className="eyebrow mb-5 flex items-center gap-4 text-brass">
              {t.book.heading}
              <span className="h-px flex-1 bg-stone" aria-hidden="true" />
              <span className="hidden normal-case tracking-normal text-muted sm:inline">{t.book.direct}</span>
            </h2>
            <StayForm today={today} />
          </div>
        </section>
      ) : null}

      {/* Prologue */}
      <section id="prologue" className="shell scroll-mt-24 py-20 sm:py-40">
        <p className="eyebrow text-center text-brass" data-reveal="fade">
          {t.prologue}
        </p>
        <ScrollText text={house ? house.story.prologue : property.introduction[0]} className="display mx-auto mt-10 max-w-5xl text-center text-[clamp(1.9rem,4.4vw,3.9rem)] leading-[1.16]" />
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
                <ChapterMark numeral="I" dark>
                  {t.chapters.door}
                </ChapterMark>
                <h2 id="ch-door" className="display mt-6 text-[2.7rem] leading-[1.02] sm:mt-8 sm:text-7xl" data-reveal>
                  {house.story.door.title[0]} <span className="accent text-plaster">{house.story.door.title[1]}</span>
                </h2>
              </div>
              <div className="relative mx-auto w-full max-w-md lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:max-w-none lg:self-center">
                <DoorPlate facade={house.images.facade} hall={house.images.hall} next="#the-house" />
                <Plate image={house.images.key} sizes="18vw" className="pointer-events-none !absolute -bottom-10 -right-10 hidden aspect-square w-[34%] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] lg:block" delay={350} />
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
                  <Link href="/about" className="link-draw eyebrow">
                    {t.door.storyLink}
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {/* II. The house: it opens, floor by floor, and every room can be walked into */}
          <section id="the-house" className="scroll-mt-0 bg-travertine py-16 sm:py-32" aria-labelledby="ch-house">
            <div className="shell">
              <div className="grid gap-5 sm:gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-end">
                <div>
                  <ChapterMark numeral="II">{t.chapters.house}</ChapterMark>
                  <h2 id="ch-house" className="display mt-6 text-[2.7rem] leading-[1.02] sm:mt-8 sm:text-7xl" data-reveal>
                    {accented(t.house.title, "accent text-rosso")}
                  </h2>
                </div>
                <p className="max-w-xl text-lg text-muted lg:justify-self-end" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {fmt(t.rooms.lead, { body: house.story.rooms.body })}
                </p>
              </div>
              <div className="mt-9 sm:mt-16">{shared ? <HouseExplorer rooms={visit} shared={shared} /> : null}</div>
              <p className="mt-10 text-center md:mt-16 md:text-left">
                <Link href="/rooms" className="link-draw eyebrow">
                  {t.rooms.allLink}
                </Link>
              </p>
            </div>
          </section>

          {/* III. A day here */}
          <section id="a-day" aria-labelledby="ch-day">
            <div className="shell pb-9 pt-16 sm:pb-10 sm:pt-36 lg:pb-0">
              <ChapterMark numeral="III">{t.chapters.day}</ChapterMark>
              <h2 id="ch-day" className="display mt-6 max-w-4xl text-[2.7rem] leading-[1.02] sm:mt-8 sm:text-7xl" data-reveal>
                {accented(t.day.title, "accent text-rosso")}
              </h2>
            </div>
            <DayStory steps={house.story.day} />
          </section>

          {/* IV. The streets around it */}
          <section id="the-streets" className="on-dark relative overflow-hidden bg-night text-white" aria-labelledby="ch-streets">
            <div className="absolute inset-0">
              <Image src={house.images.street.src} alt="" fill sizes="100vw" className="drift object-cover opacity-45" />
              <div className="absolute inset-0 bg-gradient-to-r from-night via-night/80 to-night/30" aria-hidden="true" />
            </div>
            <div className="shell relative grid gap-10 py-16 sm:gap-14 sm:py-36 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
              <div>
                <ChapterMark numeral="IV" dark>
                  {t.chapters.streets}
                </ChapterMark>
                <h2 id="ch-streets" className="display mt-8 text-5xl leading-[1.02] sm:text-7xl" data-reveal>
                  {accented(fmt(t.streets.title, { place: house.address.neighbourhood }), "accent text-plaster")}
                </h2>
                <p className="mt-8 max-w-xl text-lg text-white/80" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {fmt(t.streets.lead, { street: house.address.street })}
                </p>
                <p className="mt-10" data-reveal style={{ "--d": "220ms" } as React.CSSProperties}>
                  <Link href="/location" className="btn btn-light">
                    {t.streets.mapLink}
                  </Link>
                </p>
              </div>
              <ol className="self-end border-t border-white/25" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
                {nearbyPlaces(house)
                  .slice(0, 5)
                  .map((p) => (
                    <li key={p.name} className="flex items-baseline justify-between gap-6 border-b border-white/25 py-4">
                      <span>
                        <span className="display text-2xl">{p.name}</span>
                        <span className="eyebrow ml-3 text-white/55">{p.kind}</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap tabular-nums text-white/75">{formatDistance(p.km, f)}</span>
                    </li>
                  ))}
              </ol>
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
                  <span className="numeral tick text-brass">{String(i + 1).padStart(2, "0")}</span>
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
      <section id="next-chapter" className="on-dark bg-pine text-white" aria-labelledby="home-villa">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[19rem] overflow-hidden sm:min-h-[26rem] lg:min-h-[48rem]" data-reveal="shutter">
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
            <ChapterMark numeral={house ? "V" : "·"} dark>
              {t.villa.mark}
            </ChapterMark>
            <h2 id="home-villa" className="display mt-8 text-5xl leading-[1.02] sm:text-6xl" data-reveal>
              {accented(t.villa.title, "accent text-plaster")}
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/80" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
              {property.villa.body}
            </p>
            <dl className="mt-10 grid max-w-xl gap-x-6 border-t border-white/20 sm:grid-cols-3 sm:pt-6" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
              {property.villa.facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline justify-between gap-4 border-b border-white/20 py-3 sm:block sm:border-0 sm:py-0">
                  <dt className="eyebrow text-white/60">{fact.label}</dt>
                  <dd className="display text-2xl sm:mt-2 sm:text-3xl">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* The last page is the guest's own. */}
      <section className="shell py-20 text-center sm:py-40" aria-labelledby="home-close">
        <p className="eyebrow text-brass" data-reveal="fade">
          {t.close.mark}
        </p>
        <h2 id="home-close" className="display mx-auto mt-8 max-w-4xl text-5xl leading-[1.02] sm:text-8xl" data-reveal>
          {accented(t.close.title, "accent text-rosso")}
        </h2>
        <p className="mx-auto mt-8 max-w-lg text-lg text-muted" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
          {canBook ? t.close.canBook : t.close.cannotBook}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
          {canBook ? (
            <Link href="/book" className="btn btn-primary">
              {t.close.reserve}
            </Link>
          ) : null}
          <a href={`mailto:${property.contact.email}`} className="btn btn-outline">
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
