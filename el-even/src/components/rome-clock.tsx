"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/i18n/client";

const format = () => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" }).format(new Date());
const subscribe = (tick: () => void) => {
  const id = window.setInterval(tick, 15_000);
  return () => window.clearInterval(id);
};

/** The time at the house, right now. */
export function RomeClock({ className = "" }: { className?: string }) {
  const { t } = useI18n();
  const time = useSyncExternalStore(subscribe, format, () => "");
  return (
    <span className={className}>
      {t.clock}{time ? <span className="tabular-nums"> · {time}</span> : null}
    </span>
  );
}
