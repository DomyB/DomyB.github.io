import type { Metadata } from "next";
import Link from "next/link";
import { Photo, PreviewNotice } from "@/components/photo";
import { property } from "@/content/property";
import { specRows } from "@/content/units";
import { formatMoney } from "@/lib/dates";
import { listPublicUnits } from "@/lib/units";

export const dynamic = "force-dynamic"; // rates come from the database

export const metadata: Metadata = {
  title: "Rooms",
  description: "The rooms of the El-Even house in Rome, floor by floor: size, beds, capacity and nightly rate.",
};

const COMPARE = ["Floor", "Size", "Sleeps", "Beds", "View"];

export default async function RoomsPage() {
  const units = await listPublicUnits();
  const anyPlaceholder = units.some((u) => !u.content.verified);
  const compared = units.filter((u) => specRows(u.content, u.ops?.maxGuests).length > 0);

  return (
    <>
      <header className="shell pb-14 pt-16 sm:pb-24 sm:pt-28">
        <p className="eyebrow text-brass rise">The rooms</p>
        <h1 className="display mt-6 max-w-5xl text-6xl leading-[0.98] sm:text-8xl">
          <span className="line-mask">
            <span>One house,</span>
          </span>
          <span className="line-mask">
            <span style={{ "--d": "120ms" } as React.CSSProperties}>
              floor <span className="accent text-rosso">by floor</span>
            </span>
          </span>
        </h1>
        <p className="rise mt-8 max-w-2xl text-lg text-muted" style={{ animationDelay: "350ms" }}>
          Every room is under the same roof and each is one of a kind. They are presented the same way, from the garden to the roof, so they are easy to compare.
        </p>
      </header>

      <div className="pb-24">
        {units.length === 0 ? (
          <div className="shell">
            <div className="rule max-w-2xl pt-10">
              <p className="display text-3xl">The rooms are not yet listed online.</p>
              <p className="mt-4 text-lg text-muted">Tell the team your dates and the number of guests, and they will reply personally with what is available.</p>
              <a href={`mailto:${property.contact.email}?subject=Stay%20enquiry`} className="btn btn-primary mt-8">
                Enquire by email
              </a>
            </div>
          </div>
        ) : (
          <ul>
            {units.map(({ content: unit, ops, canBook }, i) => {
              const rows = specRows(unit, ops?.maxGuests);
              const second = unit.images.find((img, n) => n !== unit.cover && img.role !== "doorway");
              return (
                <li key={unit.slug} className="border-t border-stone">
                  <article className="shell grid items-center gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:gap-8">
                    <Link
                      href={`/rooms/${unit.slug}`}
                      className={`group relative block lg:col-span-7 ${i % 2 ? "lg:order-2 lg:col-start-6" : ""}`}
                      aria-label={`${unit.name}: see the room`}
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
                        {unit.specs.floor ?? "The house"}
                      </p>
                      <h2 className="display mt-6 text-5xl sm:text-6xl">{unit.name}</h2>
                      <p className="accent mt-2 text-xl text-muted">{unit.mood}</p>
                      <p className="mt-5 text-lg text-muted">{unit.summary}</p>
                      <dl className="mt-7 grid grid-cols-3 gap-x-6 border-y border-stone py-5">
                        {rows
                          .filter((r) => ["Size", "Sleeps"].includes(r.label))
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
                      <div className="mt-7 flex flex-wrap gap-3">
                        <Link href={`/rooms/${unit.slug}`} className="btn btn-ink">
                          See the room
                        </Link>
                        {canBook ? (
                          <Link href={`/book?unit=${unit.slug}`} className="btn btn-outline">
                            Reserve
                          </Link>
                        ) : (
                          <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(`Enquiry: ${unit.name}`)}`} className="btn btn-outline">
                            Enquire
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
              <p className="eyebrow text-brass">At a glance</p>
              <h2 id="compare" className="display mt-4 text-4xl sm:text-5xl">
                Side by side
              </h2>
              <div className="mt-8 overflow-x-auto">
                <table className="w-full min-w-[44rem] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-ink">
                      <th scope="col" className="eyebrow py-3 pr-4 text-muted">
                        Room
                      </th>
                      {COMPARE.map((h) => (
                        <th key={h} scope="col" className="eyebrow py-3 pr-4 text-muted">
                          {h}
                        </th>
                      ))}
                      <th scope="col" className="eyebrow py-3 text-right text-muted">
                        Per night
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {compared.map(({ content: unit, ops, canBook }) => {
                      const rows = new Map(specRows(unit, ops?.maxGuests).map((r) => [r.label, r.value]));
                      return (
                        <tr key={unit.slug} className="border-b border-stone transition-colors hover:bg-travertine">
                          <th scope="row" className="py-4 pr-4 font-normal">
                            <Link href={`/rooms/${unit.slug}`} className="display text-xl hover:text-rosso">
                              {unit.name}
                            </Link>
                          </th>
                          {COMPARE.map((h) => (
                            <td key={h} className="py-4 pr-4">
                              {rows.get(h) ?? "–"}
                            </td>
                          ))}
                          <td className="py-4 text-right tabular-nums">{canBook && ops?.nightlyRateCents ? formatMoney(ops.nightlyRateCents) : "–"}</td>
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
              <PreviewNotice>El-Even has not yet published its rooms. The names, details, rates and photographs here are samples for demonstration, and are hidden on the live site.</PreviewNotice>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
