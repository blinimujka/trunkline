import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Document attachments (max 10 MB each) are uploaded through Server Actions; the default limit is 1 MB.
  experimental: { serverActions: { bodySizeLimit: "25mb" } },
  // Contracts were renamed to Tenders (D-13); keep old bookmarks working.
  async redirects() {
    return [
      { source: "/contracts", destination: "/tenders", permanent: true },
      { source: "/contracts/:path*", destination: "/tenders/:path*", permanent: true },
    ];
  },
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
