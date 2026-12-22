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
    <footer className="on-dark no-print mt-auto bg-pine text-white">
      <div className="shell pt-6 sm:pt-12">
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
            <p className="mt-6 text-white/60">
              <RomeClock />
            </p>
          </div>
          <nav aria-label={t.footerNav}>
            <h2 className="text-white/60">{t.theHouse}</h2>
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
            <h2 className="text-white/60">{t.forGuests}</h2>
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
