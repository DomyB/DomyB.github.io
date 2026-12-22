"use client";

import Image from "next/image";
import { useState } from "react";
import type { HouseImage } from "@/content/house";
import { useI18n } from "@/i18n/client";

/** The front of the house. Pressing it opens the front door and walks through
    it into the hall; from there the way is up, to the rooms. */
export function DoorPlate({ facade, hall, next }: { facade: HouseImage; hall: HouseImage; next: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const sizes = "(min-width: 1024px) 42vw, 92vw";
  return (
    <div className="door" data-open={open}>
      <Image src={facade.src} alt={facade.alt} fill sizes={sizes} className="door-front object-cover" style={{ objectPosition: facade.focus }} />
      <div className="door-hall">
        <Image src={hall.src} alt={open ? hall.alt : ""} fill sizes={sizes} className="object-cover" style={{ objectPosition: hall.focus }} />
      </div>
      {open ? (
        <div className="door-card rise" style={{ animationDelay: "900ms" }} role="status">
          <p className="display text-[1.6rem] leading-tight">{t.door.welcome}</p>
          <a href={next} className="link-draw mt-3 inline-block">
            {t.explorer.climb}
          </a>
        </div>
      ) : (
        <button type="button" className="door-press" onClick={() => setOpen(true)}>
          <span className="door-word">{t.door.open}</span>
        </button>
      )}
    </div>
  );
}
