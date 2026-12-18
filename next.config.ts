import type { NextConfig } from "next";

const AI_APPS_LEGACY_PAGES = [
  "dashboard",
  "price-book",
  "plans",
  "credits",
  "sessions",
  "quotes",
  "billing",
  "insights",
] as const;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return AI_APPS_LEGACY_PAGES.map((page) => ({
      source: `/ai-apps/${page}`,
      destination: `/perplexity/${page}`,
      permanent: false,
    }));
  },
};

export default nextConfig;
