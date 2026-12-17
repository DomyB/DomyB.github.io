"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV = [
  { href: "/about", label: "The House" },
  { href: "/rooms", label: "Rooms" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact" },
];

/** Pages that open on a full-bleed photograph: the header sits over it, in white, until the page is scrolled. */
const opensOnPhoto = (pathname: string) => pathname === "/" || pathname === "/about" || /^\/rooms\/[^/]+$/.test(pathname);

export function SiteHeader() {
  const pathname = usePathname();
  const overHero = opensOnPhoto(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false); // tucked away while reading down the page
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - last) > 6) {
        setAway(y > last && y > 400);
        last = y;
      }
    };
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
      className={`no-print top-0 z-40 w-full transition-[background-color,color,transform,border-color] duration-500 focus-within:translate-y-0 ${overHero ? "fixed" : "sticky"} ${away ? "-translate-y-full" : ""} ${
        light ? "on-dark border-b border-transparent bg-transparent text-white" : "border-b border-stone bg-paper/95 text-ink backdrop-blur-sm"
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
              className="eyebrow relative py-1 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 hover:after:scale-x-100 aria-[current=page]:after:scale-x-100"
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
          <button type="button" className="grid size-11 place-items-center lg:hidden" aria-label="Open menu" onClick={() => menu.current?.showModal()}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M3 8.5h18M3 15.5h18" />
            </svg>
          </button>
        </div>
      </div>

      <dialog ref={menu} className="sheet on-dark" aria-label="Menu">
        <div className="flex h-full flex-col px-6 py-5">
          <div className="flex items-center justify-between">
            <span className="display text-2xl">El-Even</span>
            <button type="button" className="grid size-11 place-items-center" aria-label="Close menu" onClick={() => menu.current?.close()}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-12 flex flex-col">
            {[...NAV, { href: "/account", label: "My stay" }].map((item, i) => (
              <Link key={item.href} href={item.href} className="flex items-baseline gap-4 border-b border-white/15 py-4" onClick={() => menu.current?.close()}>
                <span className="numeral w-6 text-white/50">{["I", "II", "III", "IV", "V"][i]}</span>
                <span className="display text-4xl">{item.label}</span>
              </Link>
            ))}
          </nav>
          <Link href="/book" className="btn btn-ivory mt-auto w-full" onClick={() => menu.current?.close()}>
            Book a stay
          </Link>
        </div>
      </dialog>
    </header>
  );
}
