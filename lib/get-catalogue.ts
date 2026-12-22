import { cacheLife, cacheTag } from "next/cache";
import { cacheTagPrismicPages } from "@prismicio/next";
import { createClient, PRISMIC_CACHE_TAG } from "@/prismicio";
import { isMissing } from "@/lib/get-page";
import type { Offer } from "@/lib/enquiry/options";

/* Markets and products, cached and tagged like getPage (lib/get-page.ts). */

export async function getMarket(uid: string, ref?: string) {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	try {
		const market = await createClient().getByUID("market", uid, { ref });
		cacheTagPrismicPages([market]);
		return market;
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

/** A product, or null when it doesn't exist or belongs to another market. */
export async function getProduct(market: string, uid: string, ref?: string) {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	try {
		const product = await createClient().getByUID("product", uid, { ref });
		cacheTagPrismicPages([product]);
		return product.url === `/${market}/${uid}` ? product : null;
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

/**
 * What the enquiry form offers: every published product, by its fixed web
 * address, so renaming one in Prismic doesn't break links or reporting.
 */
export async function getOffers(ref?: string): Promise<Offer[]> {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	const products = await createClient().getAllByType("product", { ref });
	return products.flatMap((product) => {
		const market = product.url?.split("/")[1];
		return market && product.data.name
			? [{ id: product.uid, market, name: product.data.name, question: product.data.question }]
			: [];
	});
}
