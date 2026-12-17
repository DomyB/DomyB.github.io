import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/action-form";
import { PageIntro } from "@/components/page-intro";
import { Photo, PreviewNotice } from "@/components/photo";
import { StayForm } from "@/components/stay-form";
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

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Book a stay", description: "Check availability and book an El-Even apartment in Rome directly with the property." };

function Steps({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["Dates", "Apartment", "Your details"];
  return (
    <ol className="shell flex flex-wrap gap-x-8 gap-y-2 pt-10 sm:pt-14" aria-label="Booking steps">
      {steps.map((label, i) => {
        const n = i + 1;
        return (
          <li key={label} aria-current={n === current ? "step" : undefined} className={`eyebrow flex items-center gap-3 ${n === current ? "text-ink" : n < current ? "text-brass" : "text-muted/70"}`}>
            <span className={`grid size-6 place-items-center rounded-full border text-[0.625rem] tracking-normal ${n === current ? "border-ink bg-ink text-white" : "border-current"}`}>{n < current ? "✓" : n}</span>
            {label}
          </li>
        );
      })}
    </ol>
  );
}

type Search = { unit?: string; in?: string; out?: string; adults?: string; children?: string };

export default async function BookPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const today = todayInRome();
  const all = await listPublicUnits();
  const bookable = all.filter((u) => u.canBook);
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

  if (bookable.length === 0) {
    return (
      <>
        <PageIntro eyebrow="Reservations" title="Book a stay">
          <p>Online booking opens when the apartments and their rates are published. Until then the team takes reservations personally.</p>
        </PageIntro>
        <div className="shell pb-24">
          <a href={`mailto:${property.contact.email}?subject=Booking%20request`} className="btn btn-primary">
            Email {property.contact.email}
          </a>
        </div>
      </>
    );
  }

  const taken = hasDates ? await unavailableUnitIds(stay.checkIn, stay.checkOut) : new Set<string>();

  /* Step 2: one apartment and valid, free dates → details and payment. */
  if (selected && hasDates) {
    const quote = quoteStay(selected.ops!, stay, today);
    const free = !taken.has(selected.content.slug);
    if (quote.ok && free) {
      const [user, settings] = await Promise.all([getCurrentUser(), getSettings()]);
      const options = paymentOptions(settings);
      const here = `/book?${query(selected.content.slug)}`;
      return (
        <>
          <Steps current={3} />
          <PageIntro eyebrow="Reservations" title="Your details" />
          <div className="shell grid gap-12 pb-24 lg:grid-cols-[1.4fr_1fr]">
            <div>
              {user && isStaff(user.role) ? (
                <p className="border-l-2 border-warn bg-warn/5 px-4 py-3">
                  You are signed in as staff. Create guest bookings from <Link className="link" href="/staff/reservations/new">Staff → Reservations → New</Link>.
                </p>
              ) : (
                <ActionForm action={submitBooking} className="grid gap-10">
                  <input type="hidden" name="unit" value={selected.content.slug} />
                  <input type="hidden" name="in" value={stay.checkIn} />
                  <input type="hidden" name="out" value={stay.checkOut} />
                  <input type="hidden" name="adults" value={stay.adults} />
                  <input type="hidden" name="children" value={stay.children} />

                  <fieldset className="grid gap-5">
                    <legend className="display mb-4 text-3xl">Who is staying</legend>
                    {user ? (
                      <p className="bg-travertine px-4 py-3">
                        Booking as <strong className="font-semibold">{user.name}</strong> · {user.email}
                      </p>
                    ) : (
                      <>
                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="label" htmlFor="b-name">Full name</label>
                            <input id="b-name" name="name" className="field" autoComplete="name" required minLength={2} maxLength={120} />
                          </div>
                          <div>
                            <label className="label" htmlFor="b-email">Email</label>
                            <input id="b-email" name="email" type="email" className="field" autoComplete="email" required />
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
                      <input id="b-phone" name="phone" type="tel" className="field" autoComplete="tel" maxLength={40} defaultValue={user?.phone ?? ""} />
                    </div>
                    <details className="border-b border-stone pb-3">
                      <summary className="cursor-pointer py-1 font-semibold">Add a note for the team (optional)</summary>
                      <label className="label mt-3" htmlFor="b-note">Anything we should know</label>
                      <textarea id="b-note" name="note" className="field min-h-24" maxLength={1500} />
                    </details>
                    {!user ? (
                      <details className="border-b border-stone pb-3">
                        <summary className="cursor-pointer py-1 font-semibold">Choose a password now (optional)</summary>
                        <label className="label mt-3" htmlFor="b-password">Choose a password</label>
                        <input id="b-password" name="password" type="password" className="field" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} aria-describedby="b-password-hint" />
                        <p id="b-password-hint" className="mt-1 text-sm text-muted">
                          At least {MIN_PASSWORD_LENGTH} characters. You can also choose one after booking.
                        </p>
                      </details>
                    ) : null}
                  </fieldset>

                  <fieldset>
                    <legend className="display mb-4 text-3xl">Payment</legend>
                    {options.length ? (
                      <div className="grid gap-3">
                        {options.map((o, i) => (
                          <label key={o.choice} className="flex cursor-pointer gap-4 border border-stone bg-white p-4 has-[:checked]:border-ink has-[:checked]:shadow-[inset_3px_0_0_var(--color-rosso)]">
                            <input type="radio" name="payment" value={o.choice} defaultChecked={i === 0} required className="mt-1.5 size-4 accent-[var(--color-rosso)]" />
                            <span>
                              <span className="block font-semibold">{o.label}</span>
                              <span className="block text-sm text-muted">{o.detail}</span>
                            </span>
                          </label>
                        ))}
                      </div>
                    ) : (
                      <p className="bg-travertine px-4 py-3">
                        Nothing is charged on this website. Your dates are held for 48 hours and the team will contact you to confirm and arrange payment.
                      </p>
                    )}
                  </fieldset>

                  <div className="grid gap-5">
                    <label className="flex gap-3">
                      <input type="checkbox" name="privacy" required className="mt-1.5 size-4 accent-[var(--color-rosso)]" />
                      <span>
                        I have read the <Link className="link" href="/privacy" target="_blank">privacy notice</Link>.
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                      <SubmitButton pendingLabel="Reserving your dates…">
                        {options.length ? "Continue" : "Send booking request"}
                      </SubmitButton>
                      <p className="text-sm text-muted">Total {formatMoney(quote.totalCents)} · booked directly with the property</p>
                    </div>
                  </div>
                </ActionForm>
              )}
            </div>

            <aside className="self-start bg-travertine lg:sticky lg:top-28" aria-labelledby="summary">
              <Photo image={selected.content.images[selected.content.cover]} sizes="(min-width: 1024px) 34vw, 92vw" className="aspect-[16/10] h-auto w-full object-cover" />
              <div className="p-6 sm:p-8">
                <h2 id="summary" className="eyebrow text-brass">Your stay</h2>
                <p className="display mt-3 text-3xl">{selected.content.name}</p>
                <dl className="mt-6 divide-y divide-stone border-y border-stone">
                  <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Arrival</dt><dd>{formatDate(stay.checkIn, "weekday")}</dd></div>
                  <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Departure</dt><dd>{formatDate(stay.checkOut, "weekday")}</dd></div>
                  <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Guests</dt><dd>{stay.adults} {stay.adults === 1 ? "adult" : "adults"}{stay.children ? `, ${stay.children} ${stay.children === 1 ? "child" : "children"}` : ""}</dd></div>
                  <div className="flex justify-between gap-4 py-3"><dt className="text-muted">{quote.nights} {quote.nights === 1 ? "night" : "nights"} × {formatMoney(quote.nightlyRateCents)}</dt><dd>{formatMoney(quote.totalCents)}</dd></div>
                </dl>
                <p className="mt-5 flex items-baseline justify-between"><span className="eyebrow">Total</span><span className="display text-4xl">{formatMoney(quote.totalCents)}</span></p>
                <p className="mt-3 text-sm text-muted">Any city tourist tax is not included and, where due, is settled with the property.</p>
                <Link className="link mt-5 inline-block text-sm" href={`/book?${new URLSearchParams({ in: stay.checkIn, out: stay.checkOut, adults: String(stay.adults), children: String(stay.children) })}`}>Change apartment or dates</Link>
                {!selected.content.verified ? <div className="mt-6"><PreviewNotice>This apartment and its rate are samples. Bookings made here are test bookings.</PreviewNotice></div> : null}
              </div>
            </aside>
          </div>
        </>
      );
    }
  }

  /* Step 1: dates, then the apartments free for them. */
  const selectedProblem = selected && hasDates ? (taken.has(selected.content.slug) ? `${selected.content.name} is not available for those dates.` : (() => { const q = quoteStay(selected.ops!, stay, today); return q.ok ? null : q.message; })()) : null;
  return (
    <>
      <Steps current={hasDates ? 2 : 1} />
      <PageIntro eyebrow="Reservations" title={hasDates ? "Choose your apartment" : "Book a stay"}>
        <p>{hasDates ? "These are the apartments for your dates. You book directly with the property." : "Choose your dates to see what is available. You book directly with the property."}</p>
      </PageIntro>
      <div className="shell pb-24">
        <div className="border border-stone bg-white/60 p-5 sm:p-8">
          <StayForm today={today} unit={selected?.content.slug} initial={stay} submitLabel={hasDates ? "Update" : "Check availability"} />
        </div>
        {selectedProblem ? <p role="alert" className="mt-8 border-l-2 border-rosso bg-rosso/5 px-4 py-3 text-rosso-deep">{selectedProblem}</p> : null}

        <section className="mt-14" aria-labelledby="results">
          <h2 id="results" className="display text-3xl sm:text-4xl">
            {hasDates ? `${formatDate(stay.checkIn, "short")} to ${formatDate(stay.checkOut)}` : "The apartments"}
          </h2>
          <ul className="mt-8 grid gap-10">
            {bookable.map((u) => {
              const quote = hasDates ? quoteStay(u.ops!, stay, today) : null;
              const free = !taken.has(u.content.slug);
              const specs = u.content.specs;
              return (
                <li key={u.content.slug} className={`grid gap-6 border border-stone bg-white/60 sm:grid-cols-[minmax(0,18rem)_1fr] ${hasDates && !free ? "opacity-60" : ""}`}>
                  <Link href={`/apartments/${u.content.slug}`} className="block overflow-hidden" aria-label={`${u.content.name}: view apartment`}>
                    <Photo image={u.content.images[u.content.cover]} sizes="(min-width: 640px) 18rem, 92vw" className="aspect-[4/3] h-full w-full object-cover" />
                  </Link>
                  <div className="flex flex-wrap items-center justify-between gap-6 p-5 sm:p-6 sm:pl-0">
                    <div className="min-w-0">
                      {specs.neighbourhood ? <p className="eyebrow text-brass">{specs.neighbourhood}</p> : null}
                      <h3 className="display mt-1 text-3xl">
                        <Link href={`/apartments/${u.content.slug}`} className="hover:underline">{u.content.name}</Link>
                      </h3>
                      <p className="mt-2 text-muted">
                        Up to {u.ops!.maxGuests} guests{specs.bedrooms ? ` · ${specs.bedrooms} ${specs.bedrooms === 1 ? "bedroom" : "bedrooms"}` : ""}{specs.sizeSqm ? ` · ${specs.sizeSqm} sqm` : ""} · {formatMoney(u.ops!.nightlyRateCents!)} per night
                      </p>
                    </div>
                    {!hasDates ? (
                      <Link href={`/apartments/${u.content.slug}#book`} className="btn btn-outline">Choose dates</Link>
                    ) : !free ? (
                      <p className="text-muted">Not available for these dates</p>
                    ) : quote?.ok ? (
                      <div className="flex items-center gap-6">
                        <p className="text-right"><span className="display text-3xl">{formatMoney(quote.totalCents)}</span><br /><span className="text-sm text-muted">{quote.nights} {quote.nights === 1 ? "night" : "nights"}</span></p>
                        <Link href={`/book?${query(u.content.slug)}`} className="btn btn-primary">Select</Link>
                      </div>
                    ) : (
                      <p className="max-w-xs text-right text-muted">{quote?.message}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
        {anyPlaceholder ? <div className="mt-12 max-w-3xl"><PreviewNotice>The apartments and rates here are samples for testing the booking flow.</PreviewNotice></div> : null}
      </div>
    </>
  );
}
