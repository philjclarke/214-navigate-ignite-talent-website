/**
 * The site's absolute address, for canonical links, social images and
 * structured data. Vercel sets the production domain; locally this falls
 * back to the dev server.
 */
export const siteUrl = new URL(
	process.env.VERCEL_PROJECT_PRODUCTION_URL
		? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
		: "http://localhost:3002",
);
