import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Reservation, account and back-office pages are rendered per request from
  // the database; public editorial pages stay static.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async redirects() {
    // The rooms were first published under /apartments.
    return [
      { source: "/apartments", destination: "/rooms", permanent: true },
      { source: "/apartments/:slug", destination: "/rooms", permanent: true },
    ];
  },
  async rewrites() {
    // The pool site is plain HTML copied into public/piscina (scripts/copy-piscina.mjs).
    // Next.js serves public files by their exact name, so the two pages are mapped here.
    return [
      { source: "/piscina", destination: "/piscina/index.html" },
      { source: "/piscina/admin", destination: "/piscina/admin/index.html" },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
