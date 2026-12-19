"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type StaffNavItem = {
  href: string;
  label: string;
  count?: number;
  /** A page outside this app (the pool's own back office): opened in a new tab with an ordinary link. */
  external?: boolean;
};

export function StaffNav({ items, label }: { items: StaffNavItem[]; /** Names the navigation for screen readers. */ label: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto px-3 pb-2 lg:flex-col lg:overflow-visible lg:px-3 lg:pb-0">
      {items.map((item) => {
        const className =
          "flex shrink-0 items-center justify-between gap-3 px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-ink";
        if (item.external) {
          return (
            <a key={item.href} href={item.href} target="_blank" rel="noopener" className={className}>
              {item.label}
              <span aria-hidden="true">↗</span>
            </a>
          );
        }
        const current = item.href === "/staff" ? pathname === "/staff" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={current ? "page" : undefined}
            className={className}
          >
            {item.label}
            {item.count ? <span className="bg-rosso px-1.5 text-xs font-semibold text-white">{item.count}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
