import Image from "next/image";
import Link from "next/link";
import { publicHouse } from "@/content/house";
import { property } from "@/content/property";
import { getI18n } from "@/i18n/server";
import { LanguageSwitcher } from "./language-switcher";
import { RomeClock } from "./rome-clock";

export async function SiteFooter() {
  const house = publicHouse();
  const { m } = await getI18n();
  const nav = m.client.nav;
  const t = m.common.footer;
  return (
    <footer className="on-dark no-print mt-auto overflow-hidden bg-night text-white">
      <div className="shell pt-20 sm:pt-28">
        <div className="flex flex-wrap items-end justify-between gap-8 border-b border-white/15 pb-12">
          <p className="display max-w-2xl text-4xl leading-[1.1] sm:text-6xl">
            {t.invitation} <span className="accent text-white/70">{t.invitationAccent}</span>
          </p>
          <Link href="/book" className="btn btn-ivory">
            {nav.bookStay}
          </Link>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-white">
                <Image src="/brand/el-even-logo.svg" alt="" width={48} height={48} unoptimized />
              </span>
              <span className="display text-3xl">El-Even</span>
            </div>
            <p className="mt-5 max-w-sm text-white/70">{m.common.site.tagline}.</p>
            {house ? (
              <p className="mt-3 text-white/70">
                {house.address.street}, {house.address.postcode} {house.address.city}
              </p>
            ) : null}
            <a href={`mailto:${property.contact.email}`} className="link-draw mt-5 inline-block text-lg">
              {property.contact.email}
            </a>
            <p className="eyebrow mt-6 text-white/50">
              <RomeClock />
            </p>
          </div>
          <nav aria-label={t.footerNav}>
            <h2 className="eyebrow text-white/50">{t.theHouse}</h2>
            <ul className="mt-4 space-y-2">
              {[
                ["/about", nav.house],
                ["/rooms", nav.rooms],
                ["/location", nav.location],
                ["/book", nav.bookStay],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="hover:underline">
                    {label}
                  </Link>
                </li>
              ))}
              <li>
                {/* Plain HTML served from public/piscina, not a route of this app. */}
                <a href="/piscina" className="hover:underline">
                  {nav.pool}
                </a>
              </li>
            </ul>
          </nav>
          <nav aria-label={t.guestNav}>
            <h2 className="eyebrow text-white/50">{t.forGuests}</h2>
            <ul className="mt-4 space-y-2">
              {[
                ["/account", nav.myStay],
                ["/contact", nav.contact],
                ["/policies", t.stayInfo],
                ["/privacy", t.privacy],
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
      </div>

      {/* The name, set as large as the page allows. Decorative. */}
      <p className="display pointer-events-none select-none whitespace-nowrap text-center text-[23vw] leading-[0.8] text-white/[0.07]" aria-hidden="true">
        El-Even
      </p>

      <div className="border-t border-white/15">
        <div className="shell flex flex-col gap-2 py-6 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {property.name} · {property.legal.company} · {property.legal.registeredOffice}
          </p>
          <div className="flex items-center gap-6">
            <LanguageSwitcher placement="up" />
            <Link href="/login?next=/staff" className="hover:text-white hover:underline">
              {t.staffSignIn}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
