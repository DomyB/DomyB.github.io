import type { Locale } from "./config";
import { formatters } from "./format";
import { messages } from "./messages";

/** Messages and formatters for a language that is known rather than read from the
    request: an email to a guest in the language they booked in, an alert to the
    team in the house language. Free of request state, so logic and tests can use it. */
export function i18nFor(locale: Locale) {
  return { locale, m: messages[locale], f: formatters(locale) };
}

export type I18n = ReturnType<typeof i18nFor>;
