"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Marks every `[data-reveal]` element as shown the first time it comes into
    view. The styles live in globals.css; without this script nothing is hidden. */
export function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-shown", "");
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    let queued = 0;
    const scan = () => {
      queued = 0;
      document.querySelectorAll("[data-reveal]:not([data-shown])").forEach((el) => seen.observe(el));
    };
    scan();
    const added = new MutationObserver(() => {
      if (!queued) queued = requestAnimationFrame(scan);
    });
    added.observe(document.body, { childList: true, subtree: true });
    return () => {
      seen.disconnect();
      added.disconnect();
      if (queued) cancelAnimationFrame(queued);
    };
  }, [pathname]);
  return null;
}
