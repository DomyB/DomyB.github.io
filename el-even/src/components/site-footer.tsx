import Image from "next/image";
import Link from "next/link";
import { property } from "@/content/property";

export function SiteFooter() {
  return (
    <footer className="on-dark no-print mt-auto bg-night text-white">
      <div className="shell grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid size-12 place-items-center rounded-full bg-white">
              <Image src="/brand/el-even-logo.svg" alt="" width={48} height={48} unoptimized />
            </span>
            <span className="display text-3xl">El-Even</span>
          </div>
          <p className="mt-5 max-w-sm text-white/70">{property.tagline}.</p>
          <a href={`mailto:${property.contact.email}`} className="link mt-5 inline-block text-lg">
            {property.contact.email}
          </a>
        </div>
        <nav aria-label="Footer">
          <h2 className="eyebrow text-white/60">Explore</h2>
          <ul className="mt-4 space-y-2">
            {[
              ["/apartments", "Apartments"],
              ["/about", "About"],
              ["/location", "Location"],
              ["/book", "Book a stay"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Guest information">
          <h2 className="eyebrow text-white/60">For guests</h2>
          <ul className="mt-4 space-y-2">
            {[
              ["/account", "My stay"],
              ["/contact", "Contact"],
              ["/policies", "Stay information"],
              ["/privacy", "Privacy"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/15">
        <div className="shell flex flex-col gap-2 py-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {property.name} · {property.legal.company} · {property.legal.registeredOffice}
          </p>
          <Link href="/login?next=/staff" className="hover:text-white hover:underline">
            Staff sign-in
          </Link>
        </div>
      </div>
    </footer>
  );
}
