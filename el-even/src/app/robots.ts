import type { MetadataRoute } from "next";
import { demoMode } from "@/lib/demo";
import { appUrl } from "@/lib/email";

export default function robots(): MetadataRoute.Robots {
  // A demonstration deployment holds placeholder content and must not be indexed.
  if (demoMode()) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/staff", "/account", "/api", "/login", "/register", "/reset-password", "/forgot-password", "/piscina/admin"] }], sitemap: `${appUrl()}/sitemap.xml` };
}
