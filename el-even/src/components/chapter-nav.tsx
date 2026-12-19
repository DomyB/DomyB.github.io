"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n/client";

export type Chapter = { id: string; numeral: string; label: string };

/** A quiet index of the story down the edge of wide screens. It shows where
    you are and jumps on request; it never moves the page by itself. */
export function ChapterNav({ chapters }: { chapters: Chapter[] }) {
  const { t } = useI18n();
  const [active, setActive] = useState("");

  useEffect(() => {
    const sections = chapters.map((c) => document.getElementById(c.id)).filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((current) => (current === e.target.id ? "" : current));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [chapters]);

  return (
    <nav
      aria-label={t.chapters}
      className={`no-print pointer-events-none fixed right-5 top-1/2 z-30 hidden -translate-y-1/2 text-white mix-blend-difference transition-opacity duration-500 2xl:block ${active ? "opacity-100" : "opacity-0"}`}
    >
      <ol className="pointer-events-auto flex flex-col items-end gap-3">
        {chapters.map((c) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={active === c.id ? "true" : undefined} className="group flex items-center gap-3 py-0.5">
              <span className={`eyebrow transition-opacity duration-300 ${active === c.id ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>{c.label}</span>
              <span className="numeral w-6 text-right">{c.numeral}</span>
              <span className={`h-px bg-current transition-all duration-500 ${active === c.id ? "w-8" : "w-3 opacity-50"}`} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
