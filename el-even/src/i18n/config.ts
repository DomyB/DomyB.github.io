/* The languages the site and the back office are offered in. */

export const LOCALES = ["en", "it", "de", "fr", "es"] as const;
export type Locale = (typeof LOCALES)[number];

/** Shown to a visitor whose browser asks for none of the languages above. */
export const DEFAULT_LOCALE: Locale = "en";

/** The language the team works in. The back office opens in it until a member
    of staff chooses another, and alerts sent to the team's inbox are written in it. */
export const HOUSE_LOCALE: Locale = "it";

/** Each language under its own name, as a reader of it expects to find it. */
export const LOCALE_NAMES: Record<Locale, string> = { en: "English", it: "Italiano", de: "Deutsch", fr: "Français", es: "Español" };

/** Regional conventions for dates and numbers. */
export const INTL_TAG: Record<Locale, string> = { en: "en-GB", it: "it-IT", de: "de-DE", fr: "fr-FR", es: "es-ES" };

/** Remembers a language chosen with the switcher. Absent until someone chooses. */
export const LOCALE_COOKIE = "ee_locale";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** The best of our languages for an Accept-Language header, or null if none is asked for. */
export function negotiate(acceptLanguage: string | null | undefined): Locale | null {
  if (!acceptLanguage) return null;
  const wanted = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      const weight = q ? Number(q.slice(2)) : 1;
      return { lang: tag.toLowerCase().split("-")[0], weight: Number.isFinite(weight) ? weight : 0 };
    })
    .filter((w) => w.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  for (const w of wanted) if (isLocale(w.lang)) return w.lang;
  return null;
}
