import Image from "next/image";
import Link from "next/link";
import { ChapterNav, type Chapter } from "@/components/chapter-nav";
import { DayStory } from "@/components/day-story";
import { DragRow } from "@/components/drag-row";
import { HouseExplorer } from "@/components/house-explorer";
import { PreviewNotice } from "@/components/photo";
import { ScrollText } from "@/components/scroll-text";
import { StayForm } from "@/components/stay-form";
import { formatDistance, nearbyPlaces, publicHouse, type HouseImage } from "@/content/house";
import { property } from "@/content/property";
import { formatMoney, todayInRome } from "@/lib/dates";
import { listPublicUnits } from "@/lib/units";

export const dynamic = "force-dynamic"; // rates and the earliest bookable day come from the database and the clock

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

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

export default async function HomePage() {
  const house = publicHouse();
  const units = await listPublicUnits();
  const today = todayInRome();
  const anySample = units.some((u) => !u.content.verified) || Boolean(house && !house.verified);
  const canBook = units.some((u) => u.canBook);

  const chapters: Chapter[] = house
    ? [
        { id: "the-door", numeral: "I", label: "The door" },
        { id: "the-house", numeral: "II", label: "The house" },
        { id: "the-rooms", numeral: "III", label: "The rooms" },
        { id: "a-day", numeral: "IV", label: "A day here" },
        { id: "the-streets", numeral: "V", label: "The streets" },
        { id: "next-chapter", numeral: "VI", label: "What comes next" },
      ]
    : [];

  const opening: HouseImage = house?.images.opening ?? { src: "/photos/rome-trevi-fountain.jpg", alt: "The Trevi Fountain in Rome, lit at night", width: 2560, height: 1106 };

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
            A house in Rome
          </p>
          <h1 className="display mt-4 text-[clamp(3rem,9.5vw,8.5rem)] leading-[0.98]">
            <span className="line-mask">
              <span style={{ "--d": "500ms" } as React.CSSProperties}>Unusual hospitality</span>
            </span>
            <span className="line-mask">
              <span style={{ "--d": "650ms" } as React.CSSProperties}>
                in <span className="accent">Rome</span>
              </span>
            </span>
          </h1>
          <div className="rise mt-8 flex flex-wrap items-end justify-between gap-6" style={{ animationDelay: "1100ms" }}>
            <p className="max-w-md text-lg text-white/85">
              {house ? `One house, ${COUNT[units.length]?.toLowerCase() ?? units.length} rooms, and a story that begins at the door.` : `${property.promise}.`}
            </p>
            {house ? (
              <a href="#prologue" className="cue eyebrow hidden text-center text-white/80 hover:text-white sm:block">
                The story
              </a>
            ) : null}
          </div>
        </div>
      </section>

      {/* Booking is one step from the first screen. */}
      {canBook ? (
        <section className="shell relative z-10 -mt-20 sm:-mt-24" aria-labelledby="home-book">
          <div className="border border-stone bg-paper p-5 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.55)] sm:p-8">
            <h2 id="home-book" className="eyebrow mb-5 flex items-center gap-4 text-brass">
              Reserve your stay
              <span className="h-px flex-1 bg-stone" aria-hidden="true" />
              <span className="hidden normal-case tracking-normal text-muted sm:inline">Booked directly with the house</span>
            </h2>
            <StayForm today={today} />
          </div>
        </section>
      ) : null}

      {/* Prologue */}
      <section id="prologue" className="shell scroll-mt-24 py-28 sm:py-40">
        <p className="eyebrow text-center text-brass" data-reveal="fade">
          Prologue
        </p>
        <ScrollText text={house ? house.story.prologue : property.introduction[0]} className="display mx-auto mt-10 max-w-5xl text-center text-[clamp(1.9rem,4.4vw,3.9rem)] leading-[1.16]" />
        <p className="mx-auto mt-12 max-w-xl text-center text-lg text-muted" data-reveal>
          {property.promise}. {property.introduction[1]}
        </p>
      </section>

      {house ? (
        <>
          {/* I. The door */}
          <section id="the-door" className="on-dark scroll-mt-0 overflow-hidden bg-pine text-white" aria-labelledby="ch-door">
            <div className="shell grid items-center gap-14 py-24 sm:py-36 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-24">
              <div className="relative mx-auto w-full max-w-md lg:max-w-none">
                <Plate image={house.images.facade} sizes="(min-width: 1024px) 42vw, 92vw" className="aspect-[3/4]" drift />
                <Plate image={house.images.key} sizes="(min-width: 1024px) 18vw, 44vw" className="absolute -bottom-10 -right-4 aspect-square w-[46%] shadow-[0_30px_60px_-20px_rgb(0_0_0/0.7)] sm:-right-10" delay={350} />
              </div>
              <div className="pt-6 lg:pt-0">
                <ChapterMark numeral="I" dark>
                  The door
                </ChapterMark>
                <h2 id="ch-door" className="display mt-8 text-5xl leading-[1.02] sm:text-7xl" data-reveal>
                  {house.story.door.title[0]} <span className="accent text-plaster">{house.story.door.title[1]}</span>
                </h2>
                <div className="mt-8 max-w-xl space-y-5 text-lg text-white/80" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {house.story.door.body.map((p) => (
                    <p key={p}>{p}</p>
                  ))}
                </div>
                <p className="mt-10" data-reveal style={{ "--d": "220ms" } as React.CSSProperties}>
                  <Link href="/about" className="link-draw eyebrow">
                    The story of the house
                  </Link>
                </p>
              </div>
            </div>
          </section>

          {/* II. The house: the rooms everyone shares */}
          <section id="the-house" className="py-24 sm:py-36" aria-labelledby="ch-house">
            <div className="shell grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-end">
              <div>
                <ChapterMark numeral="II">The house</ChapterMark>
                <h2 id="ch-house" className="display mt-8 text-5xl leading-[1.02] sm:text-7xl" data-reveal>
                  A home, <span className="accent text-rosso">not</span> a hotel
                </h2>
              </div>
              <p className="max-w-xl text-lg text-muted lg:justify-self-end" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                Between the front door and your own there is a house to use as you please: rooms to read in, a table to linger at, a staircase worn by a century of feet.
              </p>
            </div>
            <DragRow label="Rooms of the house, scroll sideways" className="mt-14 sm:mt-20">
              {house.story.shared.map((s, i) => {
                const image = house.images[s.image];
                return (
                  <figure key={s.name} className={`w-[78vw] sm:w-[44vw] lg:w-[34vw] ${i % 2 ? "sm:mt-16" : ""}`}>
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone">
                      <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 34vw, (min-width: 640px) 44vw, 78vw" className="object-cover" style={{ objectPosition: image.focus }} />
                    </div>
                    <figcaption className="mt-5 flex items-baseline gap-4">
                      <span className="numeral text-brass">{String(i + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="display block text-3xl">{s.name}</span>
                        <span className="mt-1 block text-muted">{s.body}</span>
                      </span>
                    </figcaption>
                  </figure>
                );
              })}
              <div className="flex w-[70vw] flex-col justify-center sm:w-[30vw] lg:w-[24vw]">
                <p className="display text-3xl sm:text-4xl">And then, your own door.</p>
                <a href="#the-rooms" className="link-draw eyebrow mt-6 self-start">
                  The rooms
                </a>
              </div>
            </DragRow>
          </section>

          {/* III. The rooms */}
          <section id="the-rooms" className="scroll-mt-10 bg-travertine py-24 sm:py-36" aria-labelledby="ch-rooms">
            <div className="shell">
              <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-end">
                <div>
                  <ChapterMark numeral="III">The rooms</ChapterMark>
                  <h2 id="ch-rooms" className="display mt-8 text-5xl leading-[1.02] sm:text-7xl" data-reveal>
                    {COUNT[units.length] ?? units.length} rooms, <span className="accent text-rosso">no two alike</span>
                  </h2>
                </div>
                <p className="max-w-xl text-lg text-muted lg:justify-self-end" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  {house.story.rooms.body} Choose a floor on the drawing, or a name.
                </p>
              </div>
              <div className="mt-14 sm:mt-20" data-reveal>
                <HouseExplorer
                  rooms={units.map(({ content: u, ops, canBook: open }) => ({
                    slug: u.slug,
                    name: u.name,
                    numeral: u.numeral,
                    level: u.level,
                    mood: u.mood,
                    summary: u.summary,
                    floor: u.specs.floor,
                    facts: [u.specs.sleeps ? `Sleeps ${u.specs.sleeps}` : null, u.specs.sizeSqm ? `${u.specs.sizeSqm} sqm` : null].filter((f): f is string => Boolean(f)),
                    rate: open && ops?.nightlyRateCents ? formatMoney(ops.nightlyRateCents) : null,
                    canBook: open,
                    image: u.images[u.cover],
                  }))}
                />
              </div>
              <p className="mt-16" data-reveal>
                <Link href="/rooms" className="link-draw eyebrow">
                  All the rooms, side by side
                </Link>
              </p>
            </div>
          </section>

          {/* IV. A day here */}
          <section id="a-day" aria-labelledby="ch-day">
            <div className="shell py-24 sm:pb-10 sm:pt-36 lg:pb-0">
              <ChapterMark numeral="IV">A day here</ChapterMark>
              <h2 id="ch-day" className="display mt-8 max-w-4xl text-5xl leading-[1.02] sm:text-7xl" data-reveal>
                From the first coffee <span className="accent text-rosso">to the last light</span>
              </h2>
            </div>
            <DayStory steps={house.story.day} />
          </section>

          {/* V. The streets around it */}
          <section id="the-streets" className="on-dark relative overflow-hidden bg-night text-white" aria-labelledby="ch-streets">
            <div className="absolute inset-0">
              <Image src={house.images.street.src} alt="" fill sizes="100vw" className="drift object-cover opacity-45" />
              <div className="absolute inset-0 bg-gradient-to-r from-night via-night/80 to-night/30" aria-hidden="true" />
            </div>
            <div className="shell relative grid gap-14 py-24 sm:py-36 lg:grid-cols-[1.1fr_1fr] lg:gap-24">
              <div>
                <ChapterMark numeral="V" dark>
                  The streets
                </ChapterMark>
                <h2 id="ch-streets" className="display mt-8 text-5xl leading-[1.02] sm:text-7xl" data-reveal>
                  {house.address.neighbourhood}, <span className="accent text-plaster">on foot</span>
                </h2>
                <p className="mt-8 max-w-xl text-lg text-white/80" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
                  The house is on {house.address.street}, in one of the quarters El-Even calls Rome’s most exclusive: residential, green, and a few minutes from the great park and the old centre beyond it.
                </p>
                <p className="mt-10" data-reveal style={{ "--d": "220ms" } as React.CSSProperties}>
                  <Link href="/location" className="btn btn-light">
                    Explore the map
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
                      <span className="tabular-nums text-white/75">{formatDistance(p.km)}</span>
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
              What to expect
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
              <p className="display text-2xl sm:text-3xl">The rooms are not yet listed online.</p>
              <p className="mt-4 text-lg text-muted">Write to the team with your dates and they will reply personally with what is available.</p>
              <a href={`mailto:${property.contact.email}?subject=Stay%20enquiry`} className="btn btn-primary mt-8">
                Enquire by email
              </a>
            </div>
          </div>
        </section>
      )}

      {/* VI. What comes next: the villa */}
      <section id="next-chapter" className="on-dark bg-pine text-white" aria-labelledby="home-villa">
        <div className="grid lg:grid-cols-2">
          <div className="relative min-h-[26rem] overflow-hidden lg:min-h-[48rem]" data-reveal="shutter">
            <Image
              src={house ? house.images.villa.src : "/photos/countryside-walk.jpg"}
              alt={house ? house.images.villa.alt : "A man carrying a pail along a path through tall trees and wild grass"}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="drift object-cover"
              style={{ objectPosition: house?.images.villa.focus }}
            />
          </div>
          <div className="flex flex-col justify-center px-[clamp(1.25rem,5vw,5rem)] py-20 sm:py-28">
            <ChapterMark numeral={house ? "VI" : "·"} dark>
              Coming soon
            </ChapterMark>
            <h2 id="home-villa" className="display mt-8 text-5xl leading-[1.02] sm:text-6xl" data-reveal>
              The next chapter is <span className="accent text-plaster">in the countryside</span>
            </h2>
            <p className="mt-6 max-w-xl text-lg text-white/80" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
              {property.villa.body}
            </p>
            <dl className="mt-10 grid max-w-xl gap-x-6 border-t border-white/20 sm:grid-cols-3 sm:pt-6" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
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

      {/* The last page is the guest's own. */}
      <section className="shell py-28 text-center sm:py-40" aria-labelledby="home-close">
        <p className="eyebrow text-brass" data-reveal="fade">
          Your chapter
        </p>
        <h2 id="home-close" className="display mx-auto mt-8 max-w-4xl text-5xl leading-[1.02] sm:text-8xl" data-reveal>
          The rest of the story <span className="accent text-rosso">is yours</span>
        </h2>
        <p className="mx-auto mt-8 max-w-lg text-lg text-muted" data-reveal style={{ "--d": "120ms" } as React.CSSProperties}>
          {canBook ? "Choose your dates and your room. You book directly with the house, and the team takes it from there." : "Write to the team with your dates. They reply personally."}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3" data-reveal style={{ "--d": "200ms" } as React.CSSProperties}>
          {canBook ? (
            <Link href="/book" className="btn btn-primary">
              Reserve your stay
            </Link>
          ) : null}
          <a href={`mailto:${property.contact.email}`} className="btn btn-outline">
            Write to us
          </a>
        </div>
        {anySample ? (
          <div className="mx-auto mt-20 max-w-2xl text-left">
            <PreviewNotice>
              El-Even is one house in Rome; that much is confirmed. The address, the rooms, their rates, the story told on this page and every photograph are samples for demonstration, and are replaced before launch.
            </PreviewNotice>
          </div>
        ) : null}
      </section>
    </>
  );
}
