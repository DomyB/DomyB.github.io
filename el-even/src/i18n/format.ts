import { INTL_TAG, type Locale } from "./config";

/* Small, dependency-free helpers shared by server and browser code. */

/** Fills `{name}` placeholders: fmt("Hello {name}", { name: "Ada" }). Unknown placeholders are left as written. */
export function fmt(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in params ? String(params[key]) : whole));
}

/** A phrase that changes with a count, e.g. { one: "{n} night", other: "{n} nights" }. */
export type Plural = { one: string; other: string };

export type DateStyle = "long" | "short" | "weekday" | "full";

function dateOptions(style: DateStyle): Intl.DateTimeFormatOptions {
  if (style === "short") return { day: "numeric", month: "short" };
  if (style === "weekday") return { weekday: "short", day: "numeric", month: "short", year: "numeric" };
  if (style === "full") return { weekday: "long", day: "numeric", month: "long", year: "numeric" };
  return { day: "numeric", month: "long", year: "numeric" };
}

/** Dates, money and counts written the way a reader of `locale` expects.
    Stay dates are ISO calendar dates and are formatted in UTC so they never shift a day. */
export function formatters(locale: Locale) {
  const tag = INTL_TAG[locale];
  const rules = new Intl.PluralRules(tag);
  return {
    locale,
    tag,
    /** "14 March 2027" (long), "14 Mar" (short), "Sun 14 Mar 2027" (weekday), "Sunday 14 March 2027" (full). */
    date(iso: string, style: DateStyle = "long"): string {
      return new Intl.DateTimeFormat(tag, { ...dateOptions(style), timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));
    },
    /** A moment in time, shown in Rome time. */
    dateTime(ms: number): string {
      return new Intl.DateTimeFormat(tag, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Rome" }).format(new Date(ms));
    },
    /** Parts of a stay date, for layouts that set the day number large. */
    dateParts(iso: string): { day: string; weekday: string; monthYear: string } {
      const d = new Date(`${iso}T00:00:00Z`);
      const part = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(tag, { ...o, timeZone: "UTC" }).format(d);
      return { day: String(d.getUTCDate()), weekday: part({ weekday: "long" }), monthYear: part({ month: "long", year: "numeric" }) };
    },
    monthYear(year: number, monthIndex: number): string {
      return new Intl.DateTimeFormat(tag, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(year, monthIndex, 1)));
    },
    /** Two-letter weekday headings, Monday first. */
    weekdays(): string[] {
      // 4 January 2021 was a Monday.
      return Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(tag, { weekday: "short", timeZone: "UTC" }).format(new Date(Date.UTC(2021, 0, 4 + i))).replace(".", "").slice(0, 2));
    },
    money(cents: number, currency = "EUR"): string {
      // English keeps the symbol first ("€220"), as on the property's own site.
      return new Intl.NumberFormat(locale === "en" ? "en-IE" : tag, { style: "currency", currency, minimumFractionDigits: cents % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(cents / 100);
    },
    number(n: number, digits = 0): string {
      return new Intl.NumberFormat(tag, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
    },
    /** Chooses the singular or plural phrase for `n` and fills `{n}` and any other placeholders. */
    plural(n: number, forms: Plural, params: Record<string, string | number> = {}): string {
      return fmt(rules.select(n) === "one" ? forms.one : forms.other, { n, ...params });
    },
  };
}

export type Formatters = ReturnType<typeof formatters>;
