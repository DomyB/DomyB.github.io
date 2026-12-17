"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { href: "/apartments", label: "Apartments" },
  { href: "/about", label: "About" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const overHero = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    menu.current?.close();
  }, [pathname]);

  const light = overHero && !scrolled; // white text over the opening photograph
  return (
    <header
      className={`no-print top-0 z-40 w-full transition-colors duration-300 ${overHero ? "fixed" : "sticky"} ${
        light ? "on-dark bg-transparent text-white" : "border-b border-stone bg-paper/95 text-ink backdrop-blur-sm"
      }`}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <div className="shell flex h-[4.75rem] items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3" aria-label="El-Even, home">
          <span className={`grid size-11 place-items-center rounded-full ${light ? "bg-white" : ""}`}>
            <Image src="/brand/el-even-logo.svg" alt="" width={44} height={44} unoptimized />
          </span>
          <span className="display text-2xl">El-Even</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname.startsWith(item.href) ? "page" : undefined}
              className="eyebrow border-b border-transparent py-1 hover:border-current aria-[current=page]:border-current"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-5">
          <Link href="/account" className="eyebrow hidden py-1 hover:underline sm:block">
            My stay
          </Link>
          <Link href="/book" className={`btn ${light ? "btn-ivory" : "btn-primary"} btn-sm sm:min-h-[2.75rem] sm:px-7 sm:text-[0.6875rem]`}>
            Book
          </Link>
          <button
            type="button"
            className="grid size-11 place-items-center lg:hidden"
            aria-label="Open menu"
            onClick={() => menu.current?.showModal()}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          </button>
        </div>
      </div>

      <dialog ref={menu} className="sheet on-dark" aria-label="Menu">
        <div className="flex h-full flex-col px-6 py-5">
          <div className="flex items-center justify-between">
            <span className="display text-2xl">El-Even</span>
            <button type="button" className="grid size-11 place-items-center" aria-label="Close menu" onClick={() => menu.current?.close()}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-10 flex flex-col gap-2">
            {[...NAV, { href: "/account", label: "My stay" }].map((item) => (
              <Link key={item.href} href={item.href} className="display py-2 text-4xl" onClick={() => menu.current?.close()}>
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href="/book" className="btn btn-primary mt-auto w-full" onClick={() => menu.current?.close()}>
            Book a stay
          </Link>
        </div>
      </dialog>
    </header>
  );
}
