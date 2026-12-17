import type { MetadataRoute } from "next";
import { unitCatalogue } from "@/content/units";
import { appUrl } from "@/lib/email";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = appUrl();
  const pages = ["", "/apartments", "/about", "/location", "/contact", "/book", "/policies", "/privacy"];
  // Only verified apartments are listed for search engines.
  const apartments = unitCatalogue.filter((u) => u.verified).map((u) => `/apartments/${u.slug}`);
  return [...pages, ...apartments].map((path) => ({ url: `${base}${path}` }));
}
