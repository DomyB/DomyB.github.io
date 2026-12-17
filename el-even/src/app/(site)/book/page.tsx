import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { Photo, PreviewNotice } from "@/components/photo";
import { StayForm } from "@/components/stay-form";
import { publicHouse } from "@/content/house";
import { property } from "@/content/property";
import { getCurrentUser } from "@/lib/auth";
import { unavailableUnitIds } from "@/lib/bookings";
import { formatDate, formatMoney, isIsoDate, todayInRome } from "@/lib/dates";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import { isStaff } from "@/lib/permissions";
import { quoteStay } from "@/lib/pricing";
import { getSettings, paymentOptions } from "@/lib/settings";
import { listPublicUnits } from "@/lib/units";
import { submitBooking } from "./actions";
import { ARRIVAL_TIMES, OCCASIONS } from "./options";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a stay", description: "Check availability and book a room at the El-Even house in Rome directly with the property." };

function Steps({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["Dates", "Room", "Your details"];
  return (
    <ol className="flex items-center gap-3 sm:gap-5" aria-label="Booking steps">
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
function DateBlock({ label, date }: { label: string; date: string }) {
  const d = new Date(`${date}T00:00:00Z`);
  const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...o }).format(d);
  return (
    <div>
      <dt className="eyebrow text-muted">{label}</dt>
      <dd className="mt-2">
        <time dateTime={date} aria-label={formatDate(date, "weekday")} className="flex items-end gap-3">
          <span className="display text-6xl leading-[0.85]" aria-hidden="true">{part({ day: "numeric" })}</span>
          <span className="pb-0.5 text-sm leading-tight" aria-hidden="true">
            {part({ weekday: "long" })}
            <br />
            {part({ month: "long", year: "numeric" })}
          </span>
        </time>
      </dd>
    </div>
  );
}

type Search = { unit?: string; in?: string; out?: string; adults?: string; children?: string };

export default async function BookPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const today = todayInRome();
  const all = await listPublicUnits();
  const bookable = all.filter((u) => u.canBook);
  const house = publicHouse();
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
  const guestsLine = `${stay.adults} ${stay.adults === 1 ? "adult" : "adults"}${stay.children ? `, ${stay.children} ${stay.children === 1 ? "child" : "children"}` : ""}`;
  const maxGuests = Math.max(2, ...bookable.map((u) => u.ops!.maxGuests));

  if (bookable.length === 0) {
    return (
      <div className="shell py-24 sm:py-32">
        <p className="eyebrow text-brass">Reservations</p>
        <h1 className="display mt-6 text-6xl sm:text-8xl">Book a stay</h1>
        <p className="mt-8 max-w-xl text-lg text-muted">Online booking opens when the rooms and their rates are published. Until then the team takes reservations personally.</p>
        <a href={`mailto:${property.contact.email}?subject=Booking%20request`} className="btn btn-primary mt-8">
          Email {property.contact.email}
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
      return (
        <div className="shell pb-28 pt-10 sm:pt-14">
          <Steps current={3} />
          <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-20">
            <div>
              <p className="eyebrow text-brass">Almost there</p>
              <h1 className="display mt-4 text-5xl sm:text-7xl">Your details</h1>
              {user && isStaff(user.role) ? (
                <p className="mt-10 border-l-2 border-warn bg-warn/5 px-4 py-3">
                  You are signed in as staff. Create guest bookings from <Link className="link" href="/staff/reservations/new">Staff → Reservations → New</Link>.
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
                      <span className="display text-3xl">Who is staying</span>
                    </legend>
                    {user ? (
                      <p className="bg-travertine px-5 py-4">
                        Booking as <strong className="font-semibold">{user.name}</strong> · {user.email}
                      </p>
                    ) : (
                      <>
                        <div className="grid gap-7 sm:grid-cols-2">
                          <div>
                            <label className="label" htmlFor="b-name">Full name</label>
                            <input id="b-name" name="name" className="field-line" autoComplete="name" required minLength={2} maxLength={120} />
                          </div>
                          <div>
                            <label className="label" htmlFor="b-email">Email</label>
                            <input id="b-email" name="email" type="email" className="field-line" autoComplete="email" required />
                          </div>
                        </div>
                        <p className="text-sm text-muted">
                          That is all we need. Your guest account is opened for you, so you can manage this booking and message the team. Already have one?{" "}
                          <Link className="link" href={`/login?next=${encodeURIComponent(here)}`}>Sign in</Link>.
                        </p>
                      </>
                    )}
                    <div>
                      <label className="label" htmlFor="b-phone">Telephone <span className="normal-case tracking-normal">(optional, for arrival day)</span></label>
                      <input id="b-phone" name="phone" type="tel" className="field-line" autoComplete="tel" maxLength={40} defaultValue={user?.phone ?? ""} />
                    </div>
                    {!user ? (
                      <details className="border-b border-stone pb-3">
                        <summary className="cursor-pointer py-1 font-semibold">Choose a password now (optional)</summary>
                        <label className="label mt-4" htmlFor="b-password">Choose a password</label>
                        <input id="b-password" name="password" type="password" className="field-line" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} aria-describedby="b-password-hint" />
                        <p id="b-password-hint" className="mt-2 text-sm text-muted">
                          At least {MIN_PASSWORD_LENGTH} characters. You can also choose one after booking.
                        </p>
                      </details>
                    ) : null}
                  </fieldset>

                  <fieldset className="grid gap-7">
                    <legend className="mb-6 flex w-full items-baseline gap-4 border-b border-ink pb-3">
                      <span className="numeral text-brass">02</span>
                      <span className="display text-3xl">So the house is ready for you</span>
                      <span className="ml-auto text-sm text-muted">Optional</span>
                    </legend>
                    <div role="radiogroup" aria-labelledby="b-eta">
                      <p className="label" id="b-eta">When do you expect to arrive?</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ARRIVAL_TIMES.map((t, i) => (
                          <label key={t.value} className="chip">
                            <input type="radio" name="eta" value={t.value} defaultChecked={i === 0} className="sr-only" />
                            {t.label}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div role="radiogroup" aria-labelledby="b-occasion">
                      <p className="label" id="b-occasion">Is it an occasion?</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {OCCASIONS.map((o, i) => (
                          <label key={o.value} className="chip">
                            <input type="radio" name="occasion" value={o.value} defaultChecked={i === 0} className="sr-only" />
                            {o.label}
                          </label>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="label" htmlFor="b-note">Anything else we should know</label>
                      <textarea id="b-note" name="note" className="field-line min-h-20 resize-y" maxLength={1200} placeholder="Allergies, a cot, a late train…" />
                    </div>
                  </fieldset>

                  <fieldset>
                    <legend className="mb-6 flex w-full items-baseline gap-4 border-b border-ink pb-3">
                      <span className="numeral text-brass">03</span>
                      <span className="display text-3xl">Payment</span>
                    </legend>
                    {options.length ? (
                      <div className="grid gap-3">
                        {options.map((o, i) => (
                          <label key={o.choice} className="flex cursor-pointer items-start gap-4 border border-stone bg-white/70 p-5 transition-colors hover:border-muted has-[:checked]:border-ink has-[:checked]:bg-white has-[:checked]:shadow-[inset_3px_0_0_var(--color-rosso)]">
                            <input type="radio" name="payment" value={o.choice} defaultChecked={i === 0} required className="mt-1.5 size-4 accent-[var(--color-rosso)]" />
                            <span>
                              <span className="block font-semibold">{o.label}</span>
                              <span className="block text-sm text-muted">{o.detail}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="bg-travertine px-5 py-4">
                        Nothing is charged on this website. Your dates are held for 48 hours and the team will contact you to confirm and arrange payment.
                      </p>
                    )}
                  </fieldset>

                  <div className="grid gap-6">
                    <label className="flex gap-3">
                      <input type="checkbox" name="privacy" required className="mt-1.5 size-4 accent-[var(--color-rosso)]" />
                      <span>
                        I have read the <Link className="link" href="/privacy" target="_blank">privacy notice</Link>.
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                      <SubmitButton pendingLabel="Reserving your dates…">
                        {options.length ? "Continue" : "Send booking request"}
                      </SubmitButton>
                      <p className="text-sm text-muted">
                        Total <span className="display text-xl text-ink">{formatMoney(quote.totalCents)}</span> · booked directly with the house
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
                    Your stay
                    <span className="numeral normal-case">{room.numeral}</span>
                  </h2>
                  <p className="display mt-3 text-4xl">{room.name}</p>
                  {room.specs.floor ? <p className="mt-1 text-sm text-muted">{room.specs.floor}{house ? ` · ${house.name}` : ""}</p> : null}
                  <dl className="mt-7 grid grid-cols-2 gap-6 border-y border-dashed border-stone py-6">
                    <DateBlock label="Arrival" date={stay.checkIn} />
                    <DateBlock label="Departure" date={stay.checkOut} />
                  </dl>
                  <dl className="mt-2 divide-y divide-stone">
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Guests</dt><dd>{guestsLine}</dd></div>
                    <div className="flex justify-between gap-4 py-3"><dt className="text-muted">{quote.nights} {quote.nights === 1 ? "night" : "nights"} × {formatMoney(quote.nightlyRateCents)}</dt><dd>{formatMoney(quote.totalCents)}</dd></div>
                  </dl>
                  <p className="mt-4 flex items-baseline justify-between border-t border-ink pt-5"><span className="eyebrow">Total</span><span className="display text-5xl">{formatMoney(quote.totalCents)}</span></p>
                  <p className="mt-3 text-sm text-muted">Any city tourist tax is not included and, where due, is settled with the property.</p>
                  <Link className="link mt-5 inline-block text-sm" href={`/book?${new URLSearchParams({ in: stay.checkIn, out: stay.checkOut, adults: String(stay.adults), children: String(stay.children) })}`}>Change room or dates</Link>
                </div>
              </div>
              <ul className="mt-6 space-y-2 text-sm text-muted">
                <li className="flex gap-3"><span className="mt-2 size-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />Booked directly with the house, no agency in between.</li>
                <li className="flex gap-3"><span className="mt-2 size-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />Your dates are held from the moment you send this.</li>
                <li className="flex gap-3"><span className="mt-2 size-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />Follow or cancel the booking, and message the team, from your guest account.</li>
              </ul>
              {!room.verified ? <div className="mt-6"><PreviewNotice>This room and its rate are samples. Bookings made here are test bookings.</PreviewNotice></div> : null}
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
            <p className="eyebrow text-white/75">{selected ? "You are reserving" : house ? house.address.neighbourhood + ", Rome" : "Rome"}</p>
            <p className="display mt-3 text-5xl">{selected ? selected.content.name : (house?.name ?? property.name)}</p>
            {selected ? <p className="mt-2 text-white/80">{formatMoney(selected.ops!.nightlyRateCents!)} per night · up to {selected.ops!.maxGuests} guests</p> : null}
          </div>
        </div>
        <div className="shell max-w-3xl py-10 sm:py-14 lg:mx-0 lg:px-[clamp(2rem,5vw,5rem)]">
          <Steps current={1} />
          <p className="eyebrow mt-12 text-brass">Reservations</p>
          <h1 className="display mt-4 text-5xl sm:text-7xl">
            When are <span className="accent text-rosso">you coming?</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted">
            {selected ? `Choose your arrival, then your departure. Nights already taken in ${selected.content.name} are struck out.` : "Choose your arrival, then your departure. You will see which rooms are free and what each costs before giving any details."}
          </p>
          <div className="mt-10">
            <StayForm today={today} unit={selected?.content.slug} maxGuests={selected?.ops!.maxGuests ?? maxGuests} nightlyRateCents={selected?.ops!.nightlyRateCents} initial={stay} submitLabel={selected ? "Continue" : "See the rooms"} layout="open" />
          </div>
          {anyPlaceholder ? <div className="mt-12"><PreviewNotice>The rooms and rates here are samples for testing the booking flow.</PreviewNotice></div> : null}
        </div>
      </div>
    );
  }

  /* Step II: the rooms for those dates. */
  const selectedProblem = selected ? (taken.has(selected.content.slug) ? `${selected.content.name} is not available for those dates.` : (() => { const q = quoteStay(selected.ops!, stay, today); return q.ok ? null : q.message; })()) : null;
  const nights = Math.max(0, Math.round((Date.parse(stay.checkOut) - Date.parse(stay.checkIn)) / 86_400_000));
  return (
    <div className="shell pb-28 pt-10 sm:pt-14">
      <Steps current={2} />
      <div className="mt-12 flex flex-wrap items-end justify-between gap-8">
        <div>
          <p className="eyebrow text-brass">
            {formatDate(stay.checkIn, "short")} to {formatDate(stay.checkOut)} · {nights > 0 ? `${nights} ${nights === 1 ? "night" : "nights"} · ` : ""}{guestsLine}
          </p>
          <h1 className="display mt-4 text-5xl sm:text-7xl">
            Choose <span className="accent text-rosso">your room</span>
          </h1>
        </div>
        <details className="group w-full sm:w-auto">
          <summary className="btn btn-outline cursor-pointer list-none [&::-webkit-details-marker]:hidden">Change dates or guests</summary>
          <div className="mt-4 border border-stone bg-white/60 p-5 sm:w-[min(92vw,56rem)] sm:p-6">
            <StayForm today={today} unit={selected?.content.slug} maxGuests={maxGuests} initial={stay} submitLabel="Update" />
          </div>
        </details>
      </div>
      {selectedProblem ? <p role="alert" className="mt-10 border-l-2 border-rosso bg-rosso/5 px-4 py-3 text-rosso-deep">{selectedProblem}</p> : null}

      <section className="mt-12" aria-labelledby="results">
        <h2 id="results" className="sr-only">Rooms for your dates</h2>
        <ul className="grid gap-8">
          {bookable.map((u) => {
            const quote = quoteStay(u.ops!, stay, today);
            const free = !taken.has(u.content.slug);
            const specs = u.content.specs;
            const open = free && quote.ok;
            return (
              <li key={u.content.slug} className={`group grid border border-stone bg-white/60 transition-shadow duration-500 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] ${open ? "hover:shadow-[0_40px_80px_-50px_rgb(0_0_0/0.5)]" : "opacity-60"}`}>
                <Link href={`/rooms/${u.content.slug}`} className="relative block min-h-[15rem] overflow-hidden" aria-label={`${u.content.name}: see the room`}>
                  <Photo image={u.content.images[u.content.cover]} sizes="(min-width: 768px) 38vw, 92vw" className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[1600ms] ease-out ${open ? "group-hover:scale-[1.04]" : "grayscale"}`} />
                </Link>
                <div className="flex flex-col justify-between gap-8 p-6 sm:p-9">
                  <div>
                    <p className="eyebrow flex items-center gap-4 text-brass">
                      <span className="numeral normal-case">{u.content.numeral}</span>
                      <span className="h-px w-8 bg-brass" aria-hidden="true" />
                      {specs.floor ?? "The house"}
                    </p>
                    <h3 className="display mt-4 text-4xl sm:text-5xl">
                      <Link href={`/rooms/${u.content.slug}`} className="hover:text-rosso">{u.content.name}</Link>
                    </h3>
                    <p className="accent mt-1 text-lg text-muted">{u.content.mood}</p>
                    <p className="mt-4 text-muted">
                      Up to {u.ops!.maxGuests} guests{specs.beds ? ` · ${specs.beds}` : ""}{specs.sizeSqm ? ` · ${specs.sizeSqm} sqm` : ""} · {formatMoney(u.ops!.nightlyRateCents!)} per night
                    </p>
                  </div>
                  <div className="flex flex-wrap items-end justify-between gap-6 border-t border-stone pt-6">
                    {!free ? (
                      <p className="text-muted">Not available for these dates</p>
                    ) : quote.ok ? (
                      <>
                        <p>
                          <span className="display text-5xl">{formatMoney(quote.totalCents)}</span>
                          <span className="ml-3 text-sm text-muted">for {quote.nights} {quote.nights === 1 ? "night" : "nights"}</span>
                        </p>
                        <Link href={`/book?${query(u.content.slug)}`} className="btn btn-primary">Select</Link>
                      </>
                    ) : (
                      <p className="max-w-sm text-muted">{quote.message}</p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      {anyPlaceholder ? <div className="mt-12 max-w-3xl"><PreviewNotice>The rooms and rates here are samples for testing the booking flow.</PreviewNotice></div> : null}
    </div>
  );
}
