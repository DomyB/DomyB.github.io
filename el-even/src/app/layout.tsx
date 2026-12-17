import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Playfair_Display, Rufina } from "next/font/google";
import { property } from "@/content/property";
import { demoMode } from "@/lib/demo";
import { I18nProvider } from "@/i18n/client";
import { getI18n } from "@/i18n/server";
import { appUrl } from "@/lib/email";
import "./globals.css";

// Rufina is the property's own headline typeface on el-even.com.
const rufina = Rufina({ variable: "--font-rufina", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
// An italic voice for a word or two inside headlines, and for numerals.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["italic"], weight: ["400"], display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { m } = await getI18n();
  const title = `${property.name} · ${m.common.site.tagline}`;
  return {
    metadataBase: new URL(appUrl()),
    title: { default: title, template: `%s · ${property.name}` },
    description: m.common.site.description,
    icons: { icon: "/brand/el-even-logo.svg" },
    ...(demoMode() ? { robots: { index: false, follow: false } } : {}),
    openGraph: {
      type: "website",
      siteName: property.name,
      title,
      description: m.common.site.shortDescription,
      images: [{ url: "/photos/rome-trevi-fountain.jpg", width: 2560, height: 1106, alt: m.common.site.socialImageAlt }],
    },
  };
}

export const viewport: Viewport = { themeColor: "#f8f4ed", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, m } = await getI18n();
  const demo = m.common.demo;
  return (
    <html lang={locale} suppressHydrationWarning className={`${rufina.variable} ${hanken.variable} ${playfair.variable} h-full antialiased`}>
      <head>
        {/* Lets the stylesheet hold back scroll reveals only when the script that shows them can run. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js='1'" }} />
      </head>
      <body className="flex min-h-full flex-col">
        <I18nProvider locale={locale} t={m.client}>{children}</I18nProvider>
        {demoMode() ? (
          <p role="note" className="no-print fixed bottom-20 left-3 z-50 max-w-[17rem] border border-brass bg-paper px-3 py-2 text-xs leading-snug text-ink shadow-sm lg:inset-x-0 lg:bottom-0 lg:max-w-none lg:border-x-0 lg:border-b-0 lg:py-1.5 lg:text-center">
            <strong className="font-semibold">{demo.label}</strong> {demo.short}<span className="hidden sm:inline">{demo.long}</span>.
          </p>
        ) : null}
      </body>
    </html>
  );
}
