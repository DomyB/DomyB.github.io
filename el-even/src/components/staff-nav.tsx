"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function StaffNav({ items, label }: { items: { href: string; label: string; count?: number }[]; /** Names the navigation for screen readers. */ label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto px-3 pb-2 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
      {items.map((item) => {
        const current = item.href === "/staff" ? pathname === "/staff" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className="flex shrink-0 items-center justify-between gap-3 px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-ink"
          >
            {item.label}
            {item.count ? <span className="bg-rosso px-1.5 text-xs font-semibold text-white">{item.count}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
