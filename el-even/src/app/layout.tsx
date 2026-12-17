import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Playfair_Display, Rufina } from "next/font/google";
import { property } from "@/content/property";
import { demoMode } from "@/lib/demo";
import { appUrl } from "@/lib/email";
import "./globals.css";

// Rufina is the property's own headline typeface on el-even.com.
const rufina = Rufina({ variable: "--font-rufina", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });
// An italic voice for a word or two inside headlines, and for numerals.
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], style: ["italic"], weight: ["400"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${property.name} · ${property.tagline}`, template: `%s · ${property.name}` },
  description: "One house in Rome and a handful of rooms inside it: unique, cosy and stylish, with the warmth of Italian hospitality.",
  icons: { icon: "/brand/el-even-logo.svg" },
  ...(demoMode() ? { robots: { index: false, follow: false } } : {}),
  openGraph: {
    type: "website",
    siteName: property.name,
    title: `${property.name} · ${property.tagline}`,
    description: "One house in Rome and a handful of rooms inside it, each one of a kind.",
    images: [{ url: "/photos/rome-trevi-fountain.jpg", width: 2560, height: 1106, alt: "The Trevi Fountain in Rome at night" }],
  },
};

export const viewport: Viewport = { themeColor: "#f8f4ed", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${rufina.variable} ${hanken.variable} ${playfair.variable} h-full antialiased`}>
      <head>
        {/* Lets the stylesheet hold back scroll reveals only when the script that shows them can run. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.dataset.js='1'" }} />
      </head>
      <body className="flex min-h-full flex-col">
        {children}
        {demoMode() ? (
          <p role="note" className="no-print fixed bottom-20 left-3 z-50 max-w-[17rem] border border-brass bg-paper px-3 py-2 text-xs leading-snug text-ink shadow-sm lg:inset-x-0 lg:bottom-0 lg:max-w-none lg:border-x-0 lg:border-b-0 lg:py-1.5 lg:text-center">
            <strong className="font-semibold">Demonstration.</strong> Sample rooms, photographs and accounts<span className="hidden sm:inline">, not a live booking site. Do not enter real personal or payment details</span>.
          </p>
        ) : null}
      </body>
    </html>
  );
}
