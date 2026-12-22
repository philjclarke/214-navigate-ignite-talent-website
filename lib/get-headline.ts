import { asText } from "@prismicio/client";
import { getMarket, getPackage, getProduct } from "@/lib/get-catalogue";
import { getPage, getPageAt } from "@/lib/get-page";

/** The main heading of the published page at an address, or null when there isn't one. */
export async function getHeadline(path: string): Promise<string | null> {
	if (path === "/contact") return "What would you like to achieve?";

	const [, uid, child, ...rest] = path.split("/");
	if (rest.length > 0) return null;
	const [page, product, market, item] = await Promise.all([
		uid ? getPageAt(path) : getPage("home"),
		child ? getProduct(uid, child) : null,
		uid && !child ? getMarket(uid) : null,
		uid && !child ? getPackage(uid) : null,
	]);
	const offer = product ?? market ?? item;
	if (offer) return offer.data.headline || offer.data.name;
	for (const slice of page?.data.slices ?? []) {
		if (slice.slice_type === "hero") return asText(slice.primary.heading) || null;
	}
	return page?.data.nav_label ?? null;
}
