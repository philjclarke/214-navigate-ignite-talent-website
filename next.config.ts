import type { NextConfig } from "next";
import { launched } from "./lib/launch";

/*
 * Kept out of search: everything until launch, then only the working pages.
 * It's a header, not a robots meta tag, because Next marks missing pages with
 * that tag and the tests rely on it to tell them apart.
 */
const hidden = launched ? ["/brand/:path*", "/slice-simulator", "/api/:path*"] : ["/:path*"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  headers: async () =>
    hidden.map((source) => ({ source, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] })),
  // The social cards read these from disk.
  outputFileTracingIncludes: { "/social-card/*": ["./assets/**", "./public/logo-white.svg"] },
  turbopack: {
    // A stray lockfile in the home folder otherwise makes Turbopack guess the wrong root.
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
