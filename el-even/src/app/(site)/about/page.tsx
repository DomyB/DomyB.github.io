import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PreviewNotice } from "@/components/sample";
import { ScrollText } from "@/components/scroll-text";
import { publicHouse } from "@/content/house";
import { localizeHouse, localizeProperty } from "@/content/localize";
import { publicUnits } from "@/content/units";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.about.metaTitle, description: m.about.metaDescription };
}

const reveal = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

/** A heading whose <accent>…</accent> part is set in the italic accent. */
const accented = (template: string, className: string) => rich(template, { accent: (c) => <span className={className}>{c}</span> });

export default async function AboutPage() {
  const { locale, m, f } = await getI18n();
  const t = m.about;
  const original = publicHouse();
  const house = original ? localizeHouse(original, locale) : null;
  const property = localizeProperty(locale);
  const rooms = publicUnits();
  const roomCount = (m.home.roomNumbers[rooms.length] ?? f.number(rooms.length)).toLowerCase();
  const opening = house?.images.hall ?? { src: "/photos/rome-trevi-fountain.jpg", alt: t.hero.fallbackImageAlt, focus: undefined };

  return (
    <>
      <header className="on-dark relative flex h-[92svh] min-h-[32rem] items-end overflow-hidden bg-night text-white">
        <div className="hero-sink absolute inset-0">
          <Image src={opening.src} alt={opening.alt} fill preload sizes="100vw" className="slow-zoom object-cover" style={{ objectPosition: opening.focus }} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/10 to-black/75" aria-hidden="true" />
        <div className="shell relative pb-14 sm:pb-20">
          <p className="eyebrow rise text-white/80">{t.hero.eyebrow}</p>
          <h1 className="display mt-5 max-w-5xl text-[clamp(3rem,9vw,8rem)] leading-[0.98]">
            <span className="line-mask">
              <span style={reveal(150)}>{t.hero.line1}</span>
            </span>
            <span className="line-mask">
              <span style={reveal(300)}>{accented(t.hero.line2, "accent")}</span>
            </span>
          </h1>
        </div>
      </header>

      <section className="shell py-24 sm:py-36">
        <p className="eyebrow text-center text-brass" data-reveal="fade">
          {t.idea}
        </p>
        <ScrollText text={property.introduction[0]} className="display mx-auto mt-10 max-w-5xl text-center text-[clamp(1.9rem,4.2vw,3.6rem)] leading-[1.16]" />
        <p className="mx-auto mt-10 max-w-xl text-center text-lg text-muted" data-reveal>
          {property.introduction[1]}
        </p>
      </section>

      {house ? (
        <>
          {/* The house itself */}
          <section className="bg-travertine" aria-labelledby="about-house">
            <div className="shell grid items-center gap-14 py-24 sm:py-32 lg:grid-cols-2 lg:gap-24">
              <div className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden lg:max-w-none" data-reveal="shutter">
                <Image src={house.images.facade.src} alt={house.images.facade.alt} fill sizes="(min-width: 1024px) 44vw, 92vw" className="drift object-cover" style={{ objectPosition: house.images.facade.focus }} />
              </div>
              <div>
                <p className="eyebrow tick text-brass" data-reveal="fade">
                  {fmt(t.house.place, { place: house.address.neighbourhood })}
                </p>
                <h2 id="about-house" className="display text-5xl leading-[1.02] sm:text-6xl" data-reveal>
                  {accented(t.house.title, "accent text-rosso")}
                </h2>
                <div className="mt-8 max-w-xl space-y-5 text-lg text-muted" data-reveal style={reveal(120)}>
                  <p>{house.story.prologue}</p>
                  <p>{f.plural(rooms.length, t.house.inside, { street: house.address.street, count: roomCount })}</p>
                </div>
                <div className="mt-10 flex flex-wrap gap-3" data-reveal style={reveal(220)}>
                  <Link href="/rooms" className="btn btn-ink">
                    {t.house.seeRooms}
                  </Link>
                  <Link href="/location" className="btn btn-outline">
                    {t.house.whereItIs}
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* The rooms everyone shares */}
          <section className="shell py-24 sm:py-36" aria-labelledby="about-shared">
            <p className="eyebrow text-brass" data-reveal="fade">
              {t.shared.eyebrow}
            </p>
            <h2 id="about-shared" className="display mt-6 max-w-3xl text-5xl leading-[1.02] sm:text-6xl" data-reveal>
              {accented(t.shared.title, "accent text-rosso")}
            </h2>
            <ul className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-3">
              {house.story.shared.map((s, i) => {
                const image = house.images[s.image];
                return (
                  <li key={s.name} className={i === 1 ? "md:mt-20" : ""}>
                    <div className="relative aspect-[4/5] overflow-hidden bg-stone" data-reveal="shutter" style={reveal(i * 150)}>
                      <Image src={image.src} alt={image.alt} fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover" style={{ objectPosition: image.focus }} />
                    </div>
                    <p className="numeral mt-6 text-brass">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="display mt-1 text-3xl">{s.name}</h3>
                    <p className="mt-2 text-muted">{s.body}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      ) : null}

      {/* What the property says about itself */}
      <section className="on-dark bg-pine py-24 text-white sm:py-32" aria-labelledby="about-promise">
        <div className="shell">
          <h2 id="about-promise" className="display max-w-3xl text-5xl leading-[1.02] sm:text-6xl" data-reveal>
            {accented(t.promise.title, "accent text-plaster")}
          </h2>
          <ol className="mt-16 grid gap-12 md:grid-cols-3">
            {property.highlights.map((h, i) => (
              <li key={h.title} className="border-t border-white/30 pt-6" data-reveal style={reveal(i * 140)}>
                <span className="numeral text-plaster">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display mt-3 text-3xl">{h.title}</h3>
                <p className="mt-3 text-white/75">{h.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* The villa */}
      <section className="shell grid gap-10 py-24 sm:py-32 lg:grid-cols-[1fr_2fr]" aria-labelledby="about-villa">
        <p className="eyebrow tick text-brass" data-reveal="fade">
          {t.villa.eyebrow}
        </p>
        <div className="max-w-2xl" data-reveal>
          <h2 id="about-villa" className="display text-5xl leading-[1.02] sm:text-6xl">
            {property.villa.title}
          </h2>
          <p className="mt-6 text-lg text-muted">{property.villa.body}</p>
          <dl className="mt-8 divide-y divide-stone border-y border-stone">
            {property.villa.facts.map((fact) => (
              <div key={fact.label} className="flex justify-between gap-6 py-3">
                <dt className="text-muted">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            ))}
            <div className="flex justify-between gap-6 py-3">
              <dt className="text-muted">{t.villa.alsoPlanned}</dt>
              <dd className="text-right">{property.villa.alsoPromised.join(" · ")}</dd>
            </div>
          </dl>
          <p className="mt-6 text-muted">{t.villa.noDate}</p>
          {house && !house.verified ? (
            <div className="mt-12">
              <PreviewNotice>{t.sample}</PreviewNotice>
            </div>
          ) : null}
        </div>
      </section>
    </>
  );
}
