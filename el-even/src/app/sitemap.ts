import type { MetadataRoute } from "next";
import { unitCatalogue } from "@/content/units";
import { appUrl } from "@/lib/email";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const pages = ["", "/rooms", "/about", "/location", "/contact", "/book", "/policies", "/privacy", "/piscina"];
  // Only verified rooms are listed for search engines.
  const rooms = unitCatalogue.filter((u) => u.verified).map((u) => `/rooms/${u.slug}`);
  return [...pages, ...rooms].map((path) => ({ url: `${base}${path}` }));
}
