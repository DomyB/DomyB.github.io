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
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" aria-hidden="true" />
      </div>
      {open ? (
        <div className="rise absolute inset-x-0 bottom-0 p-6 sm:p-9" style={{ animationDelay: "700ms" }} role="status">
          <p className="display text-3xl leading-tight sm:text-4xl">{t.door.welcome}</p>
          <a href={next} className="btn btn-ivory mt-5 w-full sm:w-auto">
            {t.explorer.climb}
          </a>
        </div>
      ) : (
        <button type="button" className="door-press" onClick={() => setOpen(true)}>
          <span className="door-ring" aria-hidden="true" />
          <span className="door-word">{t.door.open}</span>
        </button>
      )}
    </div>
  );
}
