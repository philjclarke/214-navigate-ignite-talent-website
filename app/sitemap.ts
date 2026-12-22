import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { createClient, PRISMIC_CACHE_TAG } from "@/prismicio";
import { siteUrl } from "@/lib/site-url";

/** Every published page, and the contact page, which lives in code. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	// `fetch` keeps the response to addresses and dates, without each page's content.
	const documents = await createClient().dangerouslyGetAll({ fetch: "page.uid" });
	const pages = documents.flatMap(({ url, last_publication_date }) => (url ? [{ url, lastModified: last_publication_date }] : []));
	return [...pages, { url: "/contact" }]
		.sort((a, b) => a.url.localeCompare(b.url))
		.map((page) => ({ ...page, url: new URL(page.url, siteUrl).href }));
}
