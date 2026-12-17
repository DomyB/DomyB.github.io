"use client";

import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/i18n/client";

/** A horizontal row of cards: swiped on touch, dragged with a mouse, moved by
    the arrow buttons or the keyboard. It scrolls natively and only sideways,
    so the page's own scrolling is never taken over. */
export function DragRow({ children, label, className = "" }: { children: React.ReactNode; label: string; className?: string }) {
  const row = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const drag = useRef({ active: false, moved: false, startX: 0, startLeft: 0 });
  const { t } = useI18n();
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const share = el.clientWidth / el.scrollWidth;
      const progress = max > 0 ? el.scrollLeft / max : 0;
      if (bar.current) {
        bar.current.style.width = `${Math.min(1, share) * 100}%`;
        bar.current.style.left = `${progress * (1 - Math.min(1, share)) * 100}%`;
      }
      setEdge((e) => {
        const next = { start: el.scrollLeft < 8, end: el.scrollLeft > max - 8 };
        return next.start === e.start && next.end === e.end ? e : next;
      });
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.7, behavior: "smooth" });

  return (
    <div className={className}>
      <div
        ref={row}
        className="snap-row drag-row gap-5 px-[clamp(1.25rem,4vw,3.5rem)] sm:gap-8"
        role="group"
        aria-label={label}
        tabIndex={0}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0 || !row.current) return;
          drag.current = { active: true, moved: false, startX: e.clientX, startLeft: row.current.scrollLeft };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.active || !row.current) return;
          const dx = e.clientX - d.startX;
          if (!d.moved && Math.abs(dx) > 6) {
            d.moved = true;
            row.current.dataset.dragging = "true";
            row.current.setPointerCapture(e.pointerId);
          }
          if (d.moved) row.current.scrollLeft = d.startLeft - dx;
        }}
        onPointerUp={() => {
          drag.current.active = false;
          // Leave the flag for one frame so the click that ends a drag does not open a card.
          requestAnimationFrame(() => row.current?.removeAttribute("data-dragging"));
        }}
        onPointerCancel={() => {
          drag.current.active = false;
          row.current?.removeAttribute("data-dragging");
        }}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
      >
        {children}
      </div>
      <div className="shell mt-8 flex items-center gap-6">
        <span className="relative h-px flex-1 bg-current/20" aria-hidden="true">
          <span ref={bar} className="absolute -top-px h-[3px] bg-current transition-[left] duration-150" style={{ width: "30%", left: 0 }} />
        </span>
        <div className="flex gap-2">
          <button type="button" className="grid size-12 place-items-center rounded-full border border-current/40 transition-colors hover:border-current disabled:opacity-30" onClick={() => move(-1)} disabled={edge.start} aria-label={t.row.back}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M20 12H4M10 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className="grid size-12 place-items-center rounded-full border border-current/40 transition-colors hover:border-current disabled:opacity-30" onClick={() => move(1)} disabled={edge.end} aria-label={t.row.forward}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
