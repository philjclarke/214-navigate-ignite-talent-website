import { cacheLife, cacheTag } from "next/cache";
import { NotFoundError, ParsingError } from "@prismicio/client";
import { cacheTagPrismicPages } from "@prismicio/next";
import { createClient, PRISMIC_CACHE_TAG } from "@/prismicio";

/**
 * Fetches a page by UID, or returns null when it doesn't exist (or isn't
 * published). The result is cached until the publish webhook expires
 * PRISMIC_CACHE_TAG. "Not found" is cached as null, not thrown, so that entry
 * carries the tag too. Other errors aren't caught, so an API outage isn't
 * cached as a missing page.
 */
export async function getPage(uid: string, ref?: string) {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	try {
		const page = await createClient().getByUID("page", uid, { ref });
		cacheTagPrismicPages([page]);
		return page;
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

/** A page by its full address, or null: a nested page isn't served at its UID alone. */
export async function getPageAt(path: string, ref?: string) {
	const page = await getPage(path.split("/").at(-1)!, ref);
	return page?.url === path ? page : null;
}

/**
 * True when the document doesn't exist. That includes a type with no
 * published documents yet: Prismic's API doesn't know its fields until then,
 * and rejects a UID query with "unexpected field". Any other parsing error is
 * a real fault and still throws.
 */
export function isMissing(error: unknown): boolean {
	if (error instanceof NotFoundError) return true;
	return error instanceof ParsingError && error.message.includes("unexpected field");
}
