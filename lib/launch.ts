/**
 * Whether search engines may list this site. False until SITE_LAUNCHED is
 * "true" in Vercel's production environment, and never true on a preview.
 * Read at build time, so redeploy after changing it.
 */
export const launched = process.env.SITE_LAUNCHED === "true" && process.env.VERCEL_ENV !== "preview";
