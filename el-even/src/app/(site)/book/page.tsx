import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Photo } from "@/components/photo";
import { PreviewNotice } from "@/components/sample";
import { StayForm } from "@/components/stay-form";
import { publicHouse } from "@/content/house";
import { localizeHouse, localizeProperty } from "@/content/localize";
import { tError } from "@/i18n/errors";
import { fmt } from "@/i18n/format";
import { rich } from "@/i18n/rich";
import { getI18n } from "@/i18n/server";
import { getCurrentUser } from "@/lib/auth";
import { unavailableUnitIds } from "@/lib/bookings";
import { isIsoDate, todayInRome } from "@/lib/dates";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { isStaff } from "@/lib/permissions";
import { quoteStay } from "@/lib/pricing";
import { getSettings, paymentOptions } from "@/lib/settings";
import { ARRIVAL_WINDOWS, OCCASIONS } from "@/lib/stay-options";
import { listPublicUnits } from "@/lib/units";
import { submitBooking } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  return { title: m.book.metaTitle, description: m.book.metaDescription };
}

async function Steps({ current }: { current: 1 | 2 | 3 }) {
  const t = (await getI18n()).m.book.steps;
  const steps = [t.dates, t.room, t.details];
  return (
    <ol className="flex items-center gap-3 sm:gap-5" aria-label={t.label}>
      {steps.map((label, i) => {
        const n = i + 1;
        const state = n === current ? "now" : n < current ? "done" : "todo";
        return (
          <li key={label} aria-current={state === "now" ? "step" : undefined} className={`flex items-center gap-3 sm:gap-5 ${state === "todo" ? "text-muted/60" : state === "done" ? "text-brass" : "text-ink"}`}>
            {i ? <span className={`h-px w-6 sm:w-12 ${state === "todo" ? "bg-stone" : "bg-brass"}`} aria-hidden="true" /> : null}
            <span className="flex items-baseline gap-2">
              <span className="numeral">{state === "done" ? "✓" : ["I", "II", "III"][i]}</span>
              <span className={`eyebrow ${state === "now" ? "" : "hidden sm:inline"}`}>{label}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** A date set the way a printed reservation card sets it: the day large, the rest small. */
async function DateBlock({ label, date }: { label: string; date: string }) {
  const { f } = await getI18n();
  const parts = f.dateParts(date);
  return (
    <div>
      <dt className="eyebrow text-muted">{label}</dt>
      <dd className="mt-2">
        <time dateTime={date} aria-label={f.date(date, "weekday")} className="flex items-end gap-3">
          <span className="display text-6xl leading-[0.85]" aria-hidden="true">{parts.day}</span>
          <span className="pb-0.5 text-sm leading-tight" aria-hidden="true">
            {parts.weekday}
            <br />
            {parts.monthYear}
          </span>
        </time>
      </dd>
    </div>
  );
}

type Search = { unit?: string; in?: string; out?: string; adults?: string; children?: string };

export default async function BookPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const { locale, m, f } = await getI18n();
  const t = m.book;
  const today = todayInRome();
  const all = await listPublicUnits(locale);
  const bookable = all.filter((u) => u.canBook);
  const original = publicHouse();
  const house = original ? localizeHouse(original, locale) : null;
  const property = localizeProperty(locale);
  const stay = {
    checkIn: isIsoDate(sp.in) ? sp.in : "",
    checkOut: isIsoDate(sp.out) ? sp.out : "",
    adults: Math.max(1, Number.parseInt(sp.adults ?? "2", 10) || 2),
    children: Math.max(0, Number.parseInt(sp.children ?? "0", 10) || 0),
  };
  const hasDates = Boolean(stay.checkIn && stay.checkOut);
  const selected = sp.unit ? bookable.find((u) => u.content.slug === sp.unit) : undefined;
  const query = (unit: string) => new URLSearchParams({ unit, in: stay.checkIn, out: stay.checkOut, adults: String(stay.adults), children: String(stay.children) }).toString();
  const anyPlaceholder = bookable.some((u) => !u.content.verified);
  const guestsLine = [f.plural(stay.adults, m.common.count.adults), stay.children ? f.plural(stay.children, m.common.count.children) : null].filter(Boolean).join(", ");
  const maxGuests = Math.max(2, ...bookable.map((u) => u.ops!.maxGuests));
  const accent = (c: string) => <span className="accent text-rosso">{c}</span>;

  if (bookable.length === 0) {
    return (
      <div className="shell py-24 sm:py-32">
        <p className="eyebrow text-brass">{t.closed.eyebrow}</p>
        <h1 className="display mt-6 text-6xl sm:text-8xl">{t.closed.title}</h1>
        <p className="mt-8 max-w-xl text-lg text-muted">{t.closed.lead}</p>
        <a href={`mailto:${property.contact.email}?subject=${encodeURIComponent(t.closed.emailSubject)}`} className="btn btn-primary mt-8">
          {fmt(t.closed.email, { email: property.contact.email })}
        </a>
      </div>
    );
  }

  const taken = hasDates ? await unavailableUnitIds(stay.checkIn, stay.checkOut) : new Set<string>();

  /* Step III: one room and valid, free dates → details and payment. */
  if (selected && hasDates) {
    const quote = quoteStay(selected.ops!, stay, today);
    const free = !taken.has(selected.content.slug);
    if (quote.ok && free) {
      const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
      const options = paymentOptions(settings);
      const here = `/book?${query(selected.content.slug)}`;
      const room = selected.content;
      const d = t.details;
      const optional = (c: string) => <span className="normal-case tracking-normal">{c}</span>;
      return (
        <div className="shell pb-28 pt-10 sm:pt-14">
          <Steps current={3} />
          <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <p className="eyebrow text-brass">{d.eyebrow}</p>
              <h1 className="display mt-4 text-5xl sm:text-7xl">{d.title}</h1>
              {user && isStaff(user.role) ? (
                <p className="mt-10 border-l-2 border-warn bg-warn/5 px-4 py-3">
                  {rich(d.staff, { a: (c) => <Link className="link" href="/staff/reservations/new">{c}</Link> })}
                </p>
              ) : (
                <ActionForm action={submitBooking} className="mt-12 grid gap-14">
                  <input type="hidden" name="unit" value={room.slug} />
                  <input type="hidden" name="in" value={stay.checkIn} />
                  <input type="hidden" name="out" value={stay.checkOut} />
                  <input type="hidden" name="adults" value={stay.adults} />
                  <input type="hidden" name="children" value={stay.children} />

                  <fieldset className="grid gap-7">
                    <legend className="mb-6 flex w-full items-baseline gap-4 border-b border-ink pb-3">
                      <span className="numeral text-brass">01</span>
                      <span className="display text-3xl">{d.who.legend}</span>
                    </legend>
                    {user ? (
                      <p className="bg-travertine px-5 py-4">
                        {rich(fmt(d.who.bookingAs, { email: user.email }), { b: (c) => <strong className="font-semibold">{fmt(c, { name: user.name })}</strong> })}
                      </p>
                    ) : (
                      <>
                        <div className="grid gap-7 sm:grid-cols-2">
                          <div>
                            <label className="label" htmlFor="b-name">{d.who.name}</label>
                            <input id="b-name" name="name" className="field-line" autoComplete="name" required minLength={2} maxLength={120} />
                          </div>
                          <div>
                            <label className="label" htmlFor="b-email">{d.who.email}</label>
                            <input id="b-email" name="email" type="email" className="field-line" autoComplete="email" required />
                          </div>
                        </div>
                        <p className="text-sm text-muted">
                          {rich(d.who.account, { a: (c) => <Link className="link" href={`/login?next=${encodeURIComponent(here)}`}>{c}</Link> })}
                        </p>
                      </>
                    )}
                    <div>
                      <label className="label" htmlFor="b-phone">{rich(d.who.phone, { small: optional })}</label>
                      <input id="b-phone" name="phone" type="tel" className="field-line" autoComplete="tel" maxLength={40} defaultValue={user?.phone ?? ""} />
                    </div>
                    {!user ? (
                      <details className="border-b border-stone pb-3">
                        <summary className="cursor-pointer py-1 font-semibold">{d.who.passwordToggle}</summary>
                        <label className="label mt-4" htmlFor="b-password">{d.who.password}</label>
                        <input id="b-password" name="password" type="password" className="field-line" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} aria-describedby="b-password-hint" />
                        <p id="b-password-hint" className="mt-2 text-sm text-muted">
                          {fmt(d.who.passwordHint, { min: MIN_PASSWORD_LENGTH })}
                        </p>
                      </details>
                    ) : null}
                  </fieldset>

                  <fieldset className="grid gap-7">
                    <legend className="mb-6 flex w-full items-baseline gap-4 border-b border-ink pb-3">
                      <span className="numeral text-brass">02</span>
                      <span className="display text-3xl">{d.ready.legend}</span>
                      <span className="ml-auto text-sm text-muted">{d.ready.optional}</span>
                    </legend>
                    <div role="radiogroup" aria-labelledby="b-eta">
                      <p className="label" id="b-eta">{d.ready.arrival}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <label className="chip">
                          <input type="radio" name="eta" value="" defaultChecked className="sr-only" />
                          {m.common.arrival.unknown}
                        </label>
                        {ARRIVAL_WINDOWS.map((code) => (
                          <label key={code} className="chip">
                            <input type="radio" name="eta" value={code} className="sr-only" />
                            {m.common.arrival[code]}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div role="radiogroup" aria-labelledby="b-occasion">
                      <p className="label" id="b-occasion">{d.ready.occasion}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <label className="chip">
                          <input type="radio" name="occasion" value="" defaultChecked className="sr-only" />
                          {m.common.occasion.none}
                        </label>
                        {OCCASIONS.map((code) => (
                          <label key={code} className="chip">
                            <input type="radio" name="occasion" value={code} className="sr-only" />
                            {m.common.occasion[code]}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="label" htmlFor="b-note">{d.ready.note}</label>
                      <textarea id="b-note" name="note" className="field-line min-h-20 resize-y" maxLength={1200} placeholder={d.ready.notePlaceholder} />
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="mb-6 flex w-full items-baseline gap-4 border-b border-ink pb-3">
                      <span className="numeral text-brass">03</span>
                      <span className="display text-3xl">{d.payment.legend}</span>
                    </legend>
                    {options.length ? (
                      <div className="grid gap-3">
                        {options.map((choice, i) => (
                          <label key={choice} className="flex cursor-pointer items-start gap-4 border border-stone bg-white/70 p-5 transition-colors hover:border-muted has-[:checked]:border-ink has-[:checked]:bg-white has-[:checked]:shadow-[inset_3px_0_0_var(--color-rosso)]">
                            <input type="radio" name="payment" value={choice} defaultChecked={i === 0} required className="mt-1.5 size-4 accent-[var(--color-rosso)]" />
                            <span>
                              <span className="block font-semibold">{m.common.payment.options[choice].label}</span>
                              <span className="block text-sm text-muted">{m.common.payment.options[choice].detail}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="bg-travertine px-5 py-4">
                        {d.payment.none}
                      </p>
                    )}
                  </fieldset>

                  <div className="grid gap-6">
                    <label className="flex gap-3">
                      <input type="checkbox" name="privacy" required className="mt-1.5 size-4 accent-[var(--color-rosso)]" />
                      <span>
                        {rich(d.privacy, { a: (c) => <Link className="link" href="/privacy" target="_blank">{c}</Link> })}
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                      <SubmitButton pendingLabel={d.submitting}>
                        {options.length ? d.continue : d.send}
                      </SubmitButton>
                      <p className="text-sm text-muted">
                        {rich(fmt(d.total, { amount: f.money(quote.totalCents) }), { b: (c) => <span className="display text-xl text-ink">{c}</span> })}
                      </p>
                    </div>
                  </div>
                </ActionForm>
              )}
            </div>

            {/* The folio: what is being reserved, set like a printed card. */}
            <aside className="self-start lg:sticky lg:top-28" aria-labelledby="summary">
              <div className="border border-stone bg-white/70 shadow-[0_40px_80px_-50px_rgb(0_0_0/0.45)]">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Photo image={room.images[room.cover]} sizes="(min-width: 1024px) 36vw, 92vw" className="h-full w-full object-cover" />
                </div>
                <div className="p-6 sm:p-8">
                  <h2 id="summary" className="eyebrow flex items-center justify-between text-brass">
                    {t.summary.title}
                    <span className="numeral normal-case">{room.numeral}</span>
                  </h2>
                  <p className="display mt-3 text-4xl">{room.name}</p>
                  {room.specs.floor ? <p className="mt-1 text-sm text-muted">{room.specs.floor}{house ? ` · ${house.name}` : ""}</p> : null}
                  <dl className="mt-7 grid grid-cols-2 gap-6 border-y border-dashed border-stone py-6">
                    <DateBlock label={m.client.dates.arrival} date={stay.checkIn} />
                    <DateBlock label={m.client.dates.departure} date={stay.checkOut} />
                  </dl>
                  <dl className="mt-2 divide-y divide-stone">
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted">{t.summary.guests}</dt><dd>{guestsLine}</dd></div>
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted">{fmt(t.summary.nightsRate, { nights: f.plural(quote.nights, m.common.count.nights), rate: f.money(quote.nightlyRateCents) })}</dt><dd>{f.money(quote.totalCents)}</dd></div>
                  </dl>
                  <p className="mt-4 flex items-baseline justify-between border-t border-ink pt-5"><span className="eyebrow">{t.summary.total}</span><span className="display text-5xl">{f.money(quote.totalCents)}</span></p>
                  <p className="mt-3 text-sm text-muted">{t.summary.tax}</p>
                  <Link className="link mt-5 inline-block text-sm" href={`/book?${new URLSearchParams({ in: stay.checkIn, out: stay.checkOut, adults: String(stay.adults), children: String(stay.children) })}`}>{t.summary.change}</Link>
                </div>
              </div>
              <ul className="mt-6 space-y-2 text-sm text-muted">
                {t.summary.points.map((point) => (
                  <li key={point} className="flex gap-3"><span className="mt-2 size-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />{point}</li>
                ))}
              </ul>
              {!room.verified ? <div className="mt-6"><PreviewNotice>{t.sample.room}</PreviewNotice></div> : null}
            </aside>
          </div>
        </div>
      );
    }
  }

  /* Step I: dates, in a calendar that is already open. */
  if (!hasDates) {
    const image = selected ? selected.content.images[selected.content.cover] : house?.images.facade;
    return (
      <div className="grid lg:min-h-[calc(100svh-4.75rem)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="on-dark relative hidden overflow-hidden bg-night text-white lg:block">
          {image ? <Image src={image.src} alt={image.alt} fill sizes="42vw" preload className="slow-zoom object-cover" style={{ objectPosition: image.focus }} /> : null}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 p-12">
            <p className="eyebrow text-white/75">{selected ? t.dates.reserving : house ? `${house.address.neighbourhood}, ${property.city}` : property.city}</p>
            <p className="display mt-3 text-5xl">{selected ? selected.content.name : (house?.name ?? property.name)}</p>
            {selected ? <p className="mt-2 text-white/80">{f.plural(selected.ops!.maxGuests, t.dates.rate, { rate: f.money(selected.ops!.nightlyRateCents!) })}</p> : null}
          </div>
        </div>
        <div className="shell max-w-3xl py-10 sm:py-14 lg:mx-0 lg:px-[clamp(2rem,5vw,5rem)]">
          <Steps current={1} />
          <p className="eyebrow mt-12 text-brass">{t.dates.eyebrow}</p>
          <h1 className="display mt-4 text-5xl sm:text-7xl">
            {rich(t.dates.title, { em: accent })}
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            {selected ? fmt(t.dates.leadRoom, { room: selected.content.name }) : t.dates.lead}
          </p>
          <div className="mt-10">
            <StayForm today={today} unit={selected?.content.slug} maxGuests={selected?.ops!.maxGuests ?? maxGuests} nightlyRateCents={selected?.ops!.nightlyRateCents} initial={stay} submitLabel={selected ? t.dates.continue : t.dates.seeRooms} layout="open" />
          </div>
          {anyPlaceholder ? <div className="mt-12"><PreviewNotice>{t.sample.rooms}</PreviewNotice></div> : null}
        </div>
      </div>
    );
  }

  /* Step II: the rooms for those dates. */
  const selectedProblem = selected ? (taken.has(selected.content.slug) ? fmt(t.rooms.unavailable, { room: selected.content.name }) : (() => { const q = quoteStay(selected.ops!, stay, today); return q.ok ? null : tError(m.errors, q.error, f); })()) : null;
  const nights = Math.max(0, Math.round((Date.parse(stay.checkOut) - Date.parse(stay.checkIn)) / 86_400_000));
  return (
    <div className="shell pb-28 pt-10 sm:pt-14">
      <Steps current={2} />
      <div className="mt-12 flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="eyebrow text-brass">
            {[fmt(t.rooms.dates, { from: f.date(stay.checkIn, "short"), to: f.date(stay.checkOut) }), nights > 0 ? f.plural(nights, m.common.count.nights) : null, guestsLine].filter(Boolean).join(" · ")}
          </p>
          <h1 className="display mt-4 text-5xl sm:text-7xl">
            {rich(t.rooms.title, { em: accent })}
          </h1>
        </div>
        <details className="group w-full sm:w-auto">
          <summary className="btn btn-outline cursor-pointer list-none [&::-webkit-details-marker]:hidden">{t.rooms.change}</summary>
          <div className="mt-4 border border-stone bg-white/60 p-5 sm:w-[min(92vw,56rem)] sm:p-6">
            <StayForm today={today} unit={selected?.content.slug} maxGuests={maxGuests} initial={stay} submitLabel={t.rooms.update} />
          </div>
        </details>
      </div>
      {selectedProblem ? <p role="alert" className="mt-10 border-l-2 border-rosso bg-rosso/5 px-4 py-3 text-rosso-deep">{selectedProblem}</p> : null}

      <section className="mt-12" aria-labelledby="results">
        <h2 id="results" className="sr-only">{t.rooms.results}</h2>
        <ul className="grid gap-8">
          {bookable.map((u) => {
            const quote = quoteStay(u.ops!, stay, today);
            const free = !taken.has(u.content.slug);
            const specs = u.content.specs;
            const open = free && quote.ok;
            return (
              <li key={u.content.slug} className={`group grid border border-stone bg-white/60 transition-shadow duration-500 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] ${open ? "hover:shadow-[0_40px_80px_-50px_rgb(0_0_0/0.5)]" : "opacity-60"}`}>
                <Link href={`/rooms/${u.content.slug}`} className="relative block min-h-[15rem] overflow-hidden" aria-label={fmt(t.rooms.seeRoom, { room: u.content.name })}>
                  <Photo image={u.content.images[u.content.cover]} sizes="(min-width: 768px) 38vw, 92vw" className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out ${open ? "group-hover:scale-[1.04]" : "grayscale"}`} />
                </Link>
                <div className="flex flex-col justify-between gap-8 p-6 sm:p-9">
                  <div>
                    <p className="eyebrow flex items-center gap-4 text-brass">
                      <span className="numeral normal-case">{u.content.numeral}</span>
                      <span className="h-px w-8 bg-brass" aria-hidden="true" />
                      {specs.floor ?? t.rooms.house}
                    </p>
                    <h3 className="display mt-4 text-4xl sm:text-5xl">
                      <Link href={`/rooms/${u.content.slug}`} className="hover:text-rosso">{u.content.name}</Link>
                    </h3>
                    <p className="accent mt-1 text-lg text-muted">{u.content.mood}</p>
                    <p className="mt-4 text-muted">
                      {[f.plural(u.ops!.maxGuests, t.rooms.sleeps), specs.beds, specs.sizeSqm ? fmt(t.rooms.size, { n: specs.sizeSqm }) : null, fmt(t.rooms.perNight, { rate: f.money(u.ops!.nightlyRateCents!) })].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-6 border-t border-stone pt-6">
                    {!free ? (
                      <p className="text-muted">{t.rooms.taken}</p>
                    ) : quote.ok ? (
                      <>
                        <p>
                          <span className="display text-5xl">{f.money(quote.totalCents)}</span>
                          <span className="ml-3 text-sm text-muted">{f.plural(quote.nights, t.rooms.forNights)}</span>
                        </p>
                        <Link href={`/book?${query(u.content.slug)}`} className="btn btn-primary">{t.rooms.select}</Link>
                      </>
                    ) : (
                      <p className="max-w-sm text-muted">{tError(m.errors, quote.error, f)}</p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      {anyPlaceholder ? <div className="mt-12 max-w-3xl"><PreviewNotice>{t.sample.rooms}</PreviewNotice></div> : null}
    </div>
  );
}
