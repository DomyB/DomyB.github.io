import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk, Rufina } from "next/font/google";
import { property } from "@/content/property";
import { demoMode } from "@/lib/demo";
import { appUrl } from "@/lib/email";
import "./globals.css";

// Rufina is the property's own headline typeface on el-even.com.
const rufina = Rufina({ variable: "--font-rufina", subsets: ["latin"], weight: ["400", "700"], display: "swap" });
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(appUrl()),
  title: { default: `${property.name} · ${property.tagline}`, template: `%s · ${property.name}` },
  description: "Unique, cosy and stylish apartments in Rome’s most exclusive areas, with the warmth of Italian hospitality.",
  icons: { icon: "/brand/el-even-logo.svg" },
  ...(demoMode() ? { robots: { index: false, follow: false } } : {}),
  openGraph: {
    type: "website",
    siteName: property.name,
    title: `${property.name} · ${property.tagline}`,
    description: "Unique, cosy and stylish apartments in Rome’s most exclusive areas.",
    images: [{ url: "/photos/rome-trevi-fountain.jpg", width: 2560, height: 1106, alt: "The Trevi Fountain in Rome at night" }],
  },
};

export const viewport: Viewport = { themeColor: "#fbf9f5", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${rufina.variable} ${hanken.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        {demoMode() ? (
          <p role="note" className="no-print fixed bottom-20 left-3 z-50 max-w-[17rem] border border-brass bg-paper px-3 py-2 text-xs leading-snug text-ink shadow-sm lg:bottom-3">
            <strong className="font-semibold">Demonstration.</strong> Sample apartments, photographs and accounts<span className="hidden sm:inline">, not a live booking site. Do not enter real personal or payment details</span>.
          </p>
        ) : null}
      </body>
    </html>
  );
}
