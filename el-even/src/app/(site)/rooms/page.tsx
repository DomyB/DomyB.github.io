import type { Metadata } from "next";
import Link from "next/link";
import { Photo } from "@/components/photo";
import { PreviewNotice } from "@/components/sample";
import { property } from "@/content/property";
import type { UnitContent } from "@/content/units";
import { fmt } from "@/i18n/format";
import type { RoomsMessages } from "@/i18n/messages/en/rooms";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { listPublicUnits } from "@/lib/units";

export const dynamic = "force-dynamic"; // rates come from the database

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.rooms.index.metaTitle, description: m.rooms.index.metaDescription };
}

type Shared = RoomsMessages["shared"];
type SpecKey = keyof Shared["spec"];

const COMPARE: SpecKey[] = ["floor", "size", "sleeps", "beds", "view"];

/** The facts of a room in a fixed order, in the reader's language, so rooms compare line by line. Unknown facts are omitted. */
function specRows(unit: UnitContent, maxGuests: number | undefined, t: Shared): { key: SpecKey; label: string; value: string }[] {
  const s = unit.specs;
  const facts: [SpecKey, string | null][] = [
    ["size", s.sizeSqm ? fmt(t.sqm, { n: s.sizeSqm }) : null],
    ["sleeps", s.sleeps ? String(s.sleeps) : maxGuests && unit.verified ? String(maxGuests) : null],
    ["bedrooms", s.bedrooms != null ? String(s.bedrooms) : null],
    ["beds", s.beds],
    ["bathrooms", s.bathrooms != null ? String(s.bathrooms) : null],
    ["view", s.view],
    ["floor", s.floor],
  ];
  return facts.flatMap(([key, value]) => (value === null ? [] : [{ key, label: t.spec[key], value }]));
}

export default async function RoomsPage() {
  const { locale, m, f } = await getI18n();
  const t = m.rooms.index;
  const shared = m.rooms.shared;
  const units = await listPublicUnits(locale);
  const anyPlaceholder = units.some((u) => !u.content.verified);
  const compared = units.filter((u) => specRows(u.content, u.ops?.maxGuests, shared).length > 0);

  return (
    <>
      <header className="shell pb-14 pt-16 sm:pb-24 sm:pt-28">
        <p className="eyebrow text-brass rise">{t.eyebrow}</p>
        <h1 className="display mt-6 max-w-5xl text-6xl leading-[0.98] sm:text-8xl">
          <span className="line-mask">
            <span>{t.titleFirst}</span>
          </span>
          <span className="line-mask">
            <span style={{ "--d": "120ms" } as React.CSSProperties}>
              {rich(t.titleSecond, { accent: (c) => <span className="accent text-rosso">{c}</span> })}
            </span>
          </span>
        </h1>
        <p className="rise mt-8 max-w-2xl text-lg text-muted" style={{ animationDelay: "350ms" }}>
          {t.intro}
        </p>
      </header>

      <div className="pb-24">
        {units.length === 0 ? (
          <div className="shell">
            <div className="rule max-w-2xl pt-10">
              <p className="display text-3xl">{t.empty.title}</p>
              <p className="mt-4 text-lg text-muted">{t.empty.body}</p>
              <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(t.empty.subject)}`} className="btn btn-primary mt-8">
                {t.empty.action}
              </a>
            </div>
          </div>
        ) : (
          <ul>
            {units.map(({ content: unit, ops, canBook }, i) => {
              const rows = specRows(unit, ops?.maxGuests, shared);
              const second = unit.images.find((img, n) => n !== unit.cover && img.role !== "doorway");
              return (
                <li key={unit.slug} className="border-t border-stone">
                  <article className="shell grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
                    <Link
                      href={`/rooms/${unit.slug}`}
                      className={`group relative block lg:col-span-7 ${i % 2 ? "lg:order-2 lg:col-start-6" : ""}`}
                      aria-label={fmt(t.seeRoomLabel, { room: unit.name })}
                    >
                      <div className="overflow-hidden" data-reveal="shutter">
                        <Photo image={unit.images[unit.cover]} sizes="(min-width: 1024px) 56vw, 92vw" preload={i === 0} className="aspect-[5/4] h-auto w-full object-cover transition-transform duration-[1600ms] ease-out group-hover:scale-[1.04]" />
                      </div>
                      {second ? (
                        <div
                          className={`absolute -bottom-10 hidden w-[34%] overflow-hidden border-8 border-paper shadow-[0_30px_60px_-30px_rgb(0_0_0/0.5)] sm:block ${i % 2 ? "-left-6 lg:-left-16" : "-right-6 lg:-right-16"}`}
                          data-reveal="shutter"
                          style={{ "--d": "300ms" } as React.CSSProperties}
                        >
                          <Photo image={second} sizes="(min-width: 640px) 22vw, 1px" className="aspect-[4/5] h-auto w-full object-cover" />
                        </div>
                      ) : null}
                    </Link>
                    <div className={`lg:col-span-4 ${i % 2 ? "lg:order-1 lg:col-start-1" : "lg:col-start-9"}`} data-reveal style={{ "--d": "150ms" } as React.CSSProperties}>
                      <p className="eyebrow flex items-center gap-4 text-brass">
                        <span className="numeral normal-case">{unit.numeral}</span>
                        <span className="h-px w-10 bg-brass" aria-hidden="true" />
                        {unit.specs.floor ?? shared.theHouse}
                      </p>
                      <h2 className="display mt-6 text-5xl sm:text-6xl">{unit.name}</h2>
                      <p className="accent mt-2 text-xl text-muted">{unit.mood}</p>
                      <p className="mt-5 text-lg text-muted">{unit.summary}</p>
                      <dl className="mt-7 grid grid-cols-3 gap-x-6 border-y border-stone py-5">
                        {rows
                          .filter((r) => r.key === "size" || r.key === "sleeps")
                          .map((r) => (
                            <div key={r.key}>
                              <dt className="eyebrow text-muted">{r.label}</dt>
                              <dd className="display mt-1 text-2xl">{r.value}</dd>
                            </div>
                          ))}
                        {canBook && ops?.nightlyRateCents ? (
                          <div>
                            <dt className="eyebrow text-muted">{shared.perNight}</dt>
                            <dd className="display mt-1 text-2xl">{f.money(ops.nightlyRateCents)}</dd>
                          </div>
                        ) : null}
                      </dl>
                      <div className="mt-7 flex flex-wrap gap-3">
                        <Link href={`/rooms/${unit.slug}`} className="btn btn-ink">
                          {t.seeRoom}
                        </Link>
                        {canBook ? (
                          <Link href={`/book?unit=${unit.slug}`} className="btn btn-outline">
                            {shared.reserve}
                          </Link>
                        ) : (
                          <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(fmt(shared.enquirySubject, { room: unit.name }))}`} className="btn btn-outline">
                            {shared.enquire}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}

        <div className="shell">
          {compared.length > 1 ? (
            <section className="border-t border-stone pt-20" aria-labelledby="compare">
              <p className="eyebrow text-brass">{t.compare.eyebrow}</p>
              <h2 id="compare" className="display mt-4 text-4xl sm:text-5xl">
                {t.compare.title}
              </h2>
              <div className="mt-8 overflow-x-auto">
                <table className="w-full min-w-[44rem] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-ink">
                      <th scope="col" className="eyebrow py-3 pr-4 text-muted">
                        {t.compare.room}
                      </th>
                      {COMPARE.map((key) => (
                        <th key={key} scope="col" className="eyebrow py-3 pr-4 text-muted">
                          {shared.spec[key]}
                        </th>
                      ))}
                      <th scope="col" className="eyebrow py-3 text-right text-muted">
                        {shared.perNight}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {compared.map(({ content: unit, ops, canBook }) => {
                      const rows = new Map(specRows(unit, ops?.maxGuests, shared).map((r) => [r.key, r.value]));
                      return (
                        <tr key={unit.slug} className="border-b border-stone transition-colors hover:bg-travertine">
                          <th scope="row" className="py-4 pr-4 font-normal">
                            <Link href={`/rooms/${unit.slug}`} className="display text-xl hover:text-rosso">
                              {unit.name}
                            </Link>
                          </th>
                          {COMPARE.map((key) => (
                            <td key={key} className="py-4 pr-4">
                              {rows.get(key) ?? "–"}
                            </td>
                          ))}
                          <td className="py-4 text-right tabular-nums">{canBook && ops?.nightlyRateCents ? f.money(ops.nightlyRateCents) : "–"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          {anyPlaceholder ? (
            <div className="mt-16 max-w-3xl">
              <PreviewNotice>{t.sampleNotice}</PreviewNotice>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
