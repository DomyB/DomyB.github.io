"use client";

import { useEffect, useRef } from "react";
import { setLocale } from "@/i18n/actions";
import { useI18n } from "@/i18n/client";
import { LOCALE_NAMES, LOCALES } from "@/i18n/config";
import { fmt } from "@/i18n/format";

/** Chooses the language of the site and the back office. The choice is kept on
    this browser for a year. Works without JavaScript: each language is a
    button in a small form.
    - menu: a compact control that opens a list (header, footer, back office).
    - inline: every language side by side (the phone menu). */
export function LanguageSwitcher({ variant = "menu", placement = "down", className = "" }: { variant?: "menu" | "inline"; placement?: "down" | "up"; className?: string }) {
  const { locale, t } = useI18n();
  const details = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (variant !== "menu") return;
    const close = () => details.current?.removeAttribute("open");
    const away = (e: PointerEvent) => {
      if (details.current?.open && !details.current.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && details.current?.open) {
        close();
        details.current.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", escape);
    };
  }, [variant]);

  if (variant === "inline") {
    return (
      <form action={setLocale} className={`flex flex-wrap gap-x-5 gap-y-2 ${className}`} aria-label={t.language.label}>
        {LOCALES.map((l) => (
          <button key={l} name="locale" value={l} lang={l} aria-current={l === locale ? "true" : undefined} className="py-1 text-sm opacity-60 underline-offset-4 hover:opacity-100 aria-[current=true]:underline aria-[current=true]:opacity-100">
            {LOCALE_NAMES[l]}
          </button>
        ))}
      </form>
    );
  }

  return (
    <details ref={details} className={`relative ${className}`}>
      <summary className="eyebrow flex cursor-pointer list-none items-center gap-1.5 py-1 [&::-webkit-details-marker]:hidden" aria-label={fmt(t.language.current, { name: LOCALE_NAMES[locale] })}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.400 5.600 12 3z" />
        </svg>
        <span aria-hidden="true">{locale.toUpperCase()}</span>
      </summary>
      <form
        action={setLocale}
        aria-label={t.language.label}
        className={`absolute right-0 z-50 min-w-40 border border-stone bg-paper py-1.5 text-ink shadow-[0_18px_40px_-18px_rgb(0_0_0/0.35)] ${placement === "up" ? "bottom-full mb-2" : "top-full mt-2"}`}
        onSubmit={() => details.current?.removeAttribute("open")}
      >
        {LOCALES.map((l) => (
          <button key={l} name="locale" value={l} lang={l} aria-current={l === locale ? "true" : undefined} className="block w-full px-4 py-2 text-left text-[0.9375rem] font-normal normal-case tracking-normal hover:bg-travertine aria-[current=true]:font-semibold">
            {LOCALE_NAMES[l]}
          </button>
        ))}
      </form>
    </details>
  );
}
