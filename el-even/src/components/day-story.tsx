"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HouseImage } from "@/content/house";
import { DaySwipe } from "./day-swipe";

export type DayStep = { time: string; title: string; body: string; image: HouseImage };

/** A day in the house. On wide screens the photograph stays in place while
    the hours scroll past it and it changes with them; smaller screens get the
    whole day on one screen (day-swipe.tsx). The page scrolls normally throughout. */
export function DayStory({ steps }: { steps: DayStep[] }) {
  const [active, setActive] = useState(0);
  const items = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    items.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
    <div className="lg:hidden">
      <DaySwipe steps={steps} />
    </div>
    <div className="hidden grid-cols-2 lg:grid">
      {/* The photograph that stays. */}
      <div className="sticky top-0 h-[100svh] overflow-hidden" aria-hidden="true">
        {steps.map((s, i) => (
          <div key={s.time} className="absolute inset-0 transition-opacity duration-[1400ms] ease-out" style={{ opacity: i === active ? 1 : 0 }}>
            <Image
              src={s.image.src}
              alt=""
              fill
              sizes="50vw"
              className="object-cover transition-transform duration-[6000ms] ease-out"
              style={{ objectPosition: s.image.focus, transform: i === active ? "scale(1)" : "scale(1.08)" }}
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/20" />
        <p className="display absolute bottom-10 left-10 text-7xl tabular-nums text-white xl:text-8xl">{steps[active].time}</p>
        <div className="absolute bottom-12 right-10 flex gap-2">
          {steps.map((s, i) => (
            <span key={s.time} className={`h-px transition-all duration-700 ${i === active ? "w-10 bg-white" : "w-4 bg-white/40"}`} />
          ))}
        </div>
      </div>

      <ol className="py-[18svh]">
        {steps.map((s, i) => (
          <li
            key={s.time}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-index={i}
            className="flex min-h-[76svh] flex-col justify-center px-[clamp(2rem,6vw,6rem)]"
          >
            <div className={`transition-opacity duration-700 ${i === active ? "opacity-100" : "opacity-30"}`}>
              <p className="eyebrow text-brass">
                {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
              </p>
              <h3 className="display mt-3 text-4xl sm:text-6xl">{s.title}</h3>
              <p className="mt-5 max-w-md text-lg text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
    </>
  );
}
