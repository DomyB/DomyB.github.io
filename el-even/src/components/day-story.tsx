"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { HouseImage } from "@/content/house";

export type DayStep = { time: string; title: string; body: string; image: HouseImage };

/** A day in the house. On wide screens the photograph stays in place while
    the hours scroll past it and it changes with them; on phones each hour is
    simply a photograph with its text. The page scrolls normally throughout. */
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
    <div className="lg:grid lg:grid-cols-2">
      {/* The photograph that stays. */}
      <div className="sticky top-0 hidden h-[100svh] overflow-hidden lg:block" aria-hidden="true">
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

      <ol className="lg:py-[18svh]">
        {steps.map((s, i) => (
          <li
            key={s.time}
            ref={(el) => {
              items.current[i] = el;
            }}
            data-index={i}
            className="flex flex-col justify-center lg:min-h-[76svh] lg:px-[clamp(2rem,6vw,6rem)]"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-[16/10] lg:hidden">
              <Image src={s.image.src} alt={s.image.alt} fill sizes="100vw" className="object-cover" style={{ objectPosition: s.image.focus }} />
            </div>
            <div className={`px-[clamp(1.25rem,4vw,3.5rem)] py-12 transition-opacity duration-700 lg:px-0 lg:py-0 ${i === active ? "lg:opacity-100" : "lg:opacity-30"}`}>
              <p className="numeral text-brass lg:hidden">{s.time}</p>
              <p className="eyebrow hidden text-brass lg:block">
                {String(i + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}
              </p>
              <h3 className="display mt-3 text-4xl sm:text-6xl">{s.title}</h3>
              <p className="mt-5 max-w-md text-lg text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
