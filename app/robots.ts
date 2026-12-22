import type { MetadataRoute } from "next";
import { launched } from "@/lib/launch";
import { siteUrl } from "@/lib/site-url";

/**
 * Before launch, crawling is allowed on purpose: a search engine has to open a
 * page to see the header that keeps it out of the results (next.config.ts).
 */
export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: "*", allow: "/" },
		sitemap: launched ? new URL("/sitemap.xml", siteUrl).href : undefined,
	};
}
