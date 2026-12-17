"use client";

import { useEffect, useRef } from "react";

/** A paragraph that is read as it is scrolled: each word comes up to full ink
    as the paragraph crosses the screen. The text is always in the page; with
    reduced motion, or without JavaScript, it is simply shown. */
export function ScrollText({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = Array.from(el.querySelectorAll<HTMLElement>("[data-w]"));
    let frame = 0;
    const paint = () => {
      frame = 0;
      const box = el.getBoundingClientRect();
      const from = window.innerHeight * 0.88;
      const to = window.innerHeight * 0.3;
      const progress = Math.min(1, Math.max(0, (from - box.top) / (from - to + box.height * 0.6)));
      const lit = progress * (words.length + 3);
      words.forEach((w, i) => {
        w.style.opacity = String(Math.min(1, Math.max(0.14, lit - i)));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
      words.forEach((w) => (w.style.opacity = ""));
    };
  }, [text]);

  return (
    <p ref={ref} className={className}>
      {text.split(" ").map((word, i) => (
        <span key={i} data-w="" className="transition-opacity duration-300">
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
