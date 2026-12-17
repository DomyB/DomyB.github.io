"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";

export type MapPlace = { name: string; kind: string; note: string; lat: number; lon: number; distance: string };

/** The house and what is around it, on a map that can be explored. Choosing a
    place in the list brings it and the house into view together. The wheel
    never zooms the map, so scrolling the page past it always works. */
export function HouseMap({ house, places, directionsHref }: { house: { label: string; address: string; lat: number; lon: number }; places: MapPlace[]; directionsHref: string }) {
  const { t } = useI18n();
  const holder = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const pins = useRef<Marker[]>([]);
  const [active, setActive] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let created: LeafletMap | null = null;
    import("leaflet").then(({ default: L }) => {
      if (cancelled || !holder.current) return;
      const touch = window.matchMedia("(pointer: coarse)").matches;
      const m = L.map(holder.current, { center: [house.lat, house.lon], zoom: 15, scrollWheelZoom: false, dragging: !touch, zoomControl: false, attributionControl: true });
      L.control.zoom({ position: "bottomright" }).addTo(m);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(m);
      L.marker([house.lat, house.lon], { icon: L.divIcon({ className: "", html: '<span class="map-pin map-pin-house">E</span>', iconSize: [44, 44], iconAnchor: [22, 22] }), zIndexOffset: 1000, title: house.label, keyboard: false }).addTo(m);
      pins.current = places.map((p, i) => {
        const marker = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: "", html: `<span class="map-pin" data-pin="${i}">${i + 1}</span>`, iconSize: [28, 28], iconAnchor: [14, 14] }), title: p.name, keyboard: false }).addTo(m);
        marker.on("click", () => setActive(i));
        return marker;
      });
      created = m;
      map.current = m;
      setReady(true);
    });
    return () => {
      cancelled = true;
      created?.remove();
      map.current = null;
      pins.current = [];
    };
  }, [house.lat, house.lon, house.label, places]);

  // Bring the chosen place and the house into view together.
  useEffect(() => {
    const m = map.current;
    if (!m || !ready) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    holder.current?.querySelectorAll<HTMLElement>("[data-pin]").forEach((el) => (el.dataset.active = String(Number(el.dataset.pin) === active)));
    if (active === null) {
      m.flyTo([house.lat, house.lon], 15, { animate: !calm, duration: 1.1 });
      return;
    }
    const p = places[active];
    m.flyToBounds(
      [
        [house.lat, house.lon],
        [p.lat, p.lon],
      ],
      { padding: [70, 70], maxZoom: 16, animate: !calm, duration: 1.1 },
    );
  }, [active, ready, house.lat, house.lon, places]);

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:gap-14">
      <div>
        <button type="button" onClick={() => setActive(null)} aria-pressed={active === null} className={`flex w-full items-center gap-4 border-y py-5 text-left transition-colors ${active === null ? "border-ink" : "border-stone hover:border-ink"}`}>
          <span className="map-pin map-pin-house shrink-0" aria-hidden="true">E</span>
          <span>
            <span className="display block text-2xl">{house.label}</span>
            <span className="block text-muted">{house.address}</span>
          </span>
        </button>
        <ol>
          {places.map((p, i) => (
            <li key={p.name} className="border-b border-stone">
              <button type="button" onClick={() => setActive(i)} aria-pressed={active === i} className="group grid w-full grid-cols-[2rem_1fr_auto] items-baseline gap-x-3 py-4 text-left">
                <span className={`map-pin self-center ${active === i ? "" : "group-hover:border-rosso"}`} data-active={active === i} aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <span className="block font-semibold">{p.name}</span>
                  <span className="block text-sm text-muted">{p.kind}</span>
                </span>
                <span className="text-sm tabular-nums text-muted">{p.distance}</span>
                <span className={`col-span-2 col-start-2 grid text-sm text-muted transition-[grid-template-rows,opacity] duration-500 ${active === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <span className="overflow-hidden">
                    <span className="block pt-2">{p.note}</span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-sm text-muted">{t.map.distances}</p>
      </div>

      <div className="relative order-first self-start lg:sticky lg:top-28 lg:order-none">
        <div ref={holder} className="house-map h-[26rem] w-full border border-stone bg-travertine sm:h-[34rem] lg:h-[calc(100svh-9rem)] lg:max-h-[46rem]" role="application" aria-label={fmt(t.map.label, { house: house.label })} />
        <a href={directionsHref} target="_blank" rel="noopener" className="btn btn-ivory btn-sm absolute left-3 top-3 z-[500] shadow-sm">
          {t.map.directions}
        </a>
      </div>
    </div>
  );
}
