import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { Photo, PreviewNotice } from "@/components/photo";
import { property } from "@/content/property";
import { specRows } from "@/content/units";
import { formatMoney } from "@/lib/dates";
import { listPublicUnits } from "@/lib/units";

export const dynamic = "force-dynamic"; // rates come from the database

export const metadata: Metadata = {
  title: "Apartments",
  description: "The El-Even apartments in Rome, side by side: size, beds, capacity and nightly rate.",
};

export default async function ApartmentsPage() {
  const units = await listPublicUnits();
  const anyPlaceholder = units.some((u) => !u.content.verified);
  const compared = units.filter((u) => specRows(u.content, u.ops?.maxGuests).length > 0);

  return (
    <>
      <PageIntro eyebrow="The collection" title="Apartments">
        <p>Unique, cosy and stylish apartments in Rome. Every one is presented the same way, so they are easy to compare.</p>
      </PageIntro>

      <div className="shell pb-24">
        {units.length === 0 ? (
          <div className="rule max-w-2xl pt-10">
            <p className="display text-3xl">The individual apartments are not yet listed online.</p>
            <p className="mt-4 text-lg text-muted">Tell the team your dates and the number of guests, and they will reply personally with what is available.</p>
            <a href={`mailto:${property.contact.email}?subject=Stay%20enquiry`} className="btn btn-primary mt-8">
              Enquire by email
            </a>
          </div>
        ) : (
          <ul className="space-y-24 sm:space-y-32">
            {units.map(({ content: unit, ops, canBook }, i) => {
              const rows = specRows(unit, ops?.maxGuests);
              return (
                <li key={unit.slug} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
                  <Link href={`/apartments/${unit.slug}`} className={`group relative block overflow-hidden ${i % 2 ? "lg:order-2" : ""}`} aria-label={`${unit.name}: view apartment`}>
                    <Photo image={unit.images[unit.cover]} sizes="(min-width: 1024px) 50vw, 92vw" preload={i === 0} className="aspect-[5/4] h-auto w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]" />
                  </Link>
                  <div>
                    {unit.specs.neighbourhood ? <p className="eyebrow tick text-brass">{unit.specs.neighbourhood}</p> : null}
                    <h2 className="display text-4xl sm:text-6xl">{unit.name}</h2>
                    <p className="mt-4 text-lg text-muted">{unit.summary}</p>
                    <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-stone py-5 sm:grid-cols-3">
                      {rows.length ? (
                        rows.slice(0, 6).map((r) => (
                          <div key={r.label}>
                            <dt className="eyebrow text-muted">{r.label}</dt>
                            <dd className="mt-1">{r.value}</dd>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full">
                          <dt className="eyebrow text-muted">Details</dt>
                          <dd className="mt-1 text-muted">Size, beds and capacity to be confirmed by the property.</dd>
                        </div>
                      )}
                      {canBook && ops?.nightlyRateCents ? (
                        <div>
                          <dt className="eyebrow text-muted">Per night</dt>
                          <dd className="mt-1">{formatMoney(ops.nightlyRateCents)}</dd>
                        </div>
                      ) : null}
                    </dl>
                    <div className="mt-6 flex flex-wrap gap-3">
                      <Link href={`/apartments/${unit.slug}`} className="btn btn-outline">
                        View apartment
                      </Link>
                      {canBook ? (
                        <Link href={`/book?unit=${unit.slug}`} className="btn btn-primary">
                          Book
                        </Link>
                      ) : (
                        <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(`Enquiry: ${unit.name}`)}`} className="btn btn-primary">
                          Enquire
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {anyPlaceholder ? (
          <div className="mt-20 max-w-3xl">
            <PreviewNotice>
              El-Even has not yet published its apartments. The names, details, rates, locations and photographs here are samples for demonstration, and are hidden on the live site.
            </PreviewNotice>
          </div>
        ) : null}

        {compared.length > 1 ? (
          <section className="mt-24" aria-labelledby="compare">
            <h2 id="compare" className="display text-4xl">
              Side by side
            </h2>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[40rem] border-collapse text-left">
                <thead>
                  <tr className="border-b border-ink">
                    <th scope="col" className="eyebrow py-3 pr-4 text-muted">
                      Apartment
                    </th>
                    {["Size", "Sleeps", "Bedrooms", "Beds", "View"].map((h) => (
                      <th key={h} scope="col" className="eyebrow py-3 pr-4 text-muted">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {compared.map(({ content: unit, ops }) => {
                    const rows = new Map(specRows(unit, ops?.maxGuests).map((r) => [r.label, r.value]));
                    return (
                      <tr key={unit.slug} className="border-b border-stone">
                        <th scope="row" className="py-4 pr-4 font-semibold">
                          <Link href={`/apartments/${unit.slug}`} className="link">
                            {unit.name}
                          </Link>
                        </th>
                        {["Size", "Sleeps", "Bedrooms", "Beds", "View"].map((h) => (
                          <td key={h} className="py-4 pr-4">
                            {rows.get(h) ?? "–"}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </div>
    </>
  );
}
