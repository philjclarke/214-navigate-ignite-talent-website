import { cacheLife, cacheTag } from "next/cache";
import { cacheTagPrismicPages } from "@prismicio/next";
import { createClient, PRISMIC_CACHE_TAG } from "@/prismicio";
import { isMissing } from "@/lib/get-page";
import { MARKETS } from "@/lib/site-nav";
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
 * What the enquiry form offers: every published product and package, by its fixed web
 * address, so renaming one in Prismic doesn't break links or reporting.
 */
export async function getOffers(ref?: string): Promise<Offer[]> {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	const [products, packages] = await Promise.all([
		createClient().getAllByType("product", { ref }),
		createClient().getAllByType("package", { ref }),
	]);
	const forAnyMarket = packages.flatMap(({ uid, data }) =>
		data.name ? [{ id: uid, market: null, name: data.name, question: data.question }] : [],
	);
	const forOneMarket = products.flatMap((product) => {
		const market = product.url?.split("/")[1];
		return market && product.data.name
			? [{ id: product.uid, market, name: product.data.name, question: product.data.question }]
			: [];
	});
	return [...forAnyMarket, ...forOneMarket];
}

/** A package, such as Network Access, which any market can buy. */
export async function getPackage(uid: string, ref?: string) {
	return (await getPackages(ref)).find((item) => item.uid === uid) ?? null;
}

/** Every published package. */
export async function getPackages(ref?: string) {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	return createClient().getAllByType("package", { ref });
}

/** The published products of each published market, in the order editors set. */
export async function getCatalogue(ref?: string) {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	const [markets, products] = await Promise.all([
		createClient().getAllByType("market", { ref }),
		createClient().getAllByType("product", { ref }),
	]);
	return MARKETS.flatMap(({ href, label }) => {
		const market = markets.find((item) => item.url === href);
		const items = (market?.data.products ?? []).flatMap(({ product }) => {
			const found = "id" in product && products.find((item) => item.id === product.id);
			return found && found.url ? [found] : [];
		});
		return items.length > 0 ? [{ href, name: market?.data.name ?? label, products: items }] : [];
	});
}
