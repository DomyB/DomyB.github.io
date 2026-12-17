"use client";

import { createContext, useContext, useMemo } from "react";
import type { Locale } from "./config";
import { formatters, type Formatters } from "./format";
import type { ClientMessages } from "./messages/en/client";

type Value = { locale: Locale; t: ClientMessages };
const I18nContext = createContext<Value | null>(null);

/** Hands interactive components their language. Only the `client` messages cross
    to the browser; pages read everything else on the server. */
export function I18nProvider({ locale, t, children }: Value & { children: React.ReactNode }) {
  const value = useMemo(() => ({ locale, t }), [locale, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Value & { f: Formatters } {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside <I18nProvider>.");
  const f = useMemo(() => formatters(value.locale), [value.locale]);
  return { ...value, f };
}
