import { cacheLife, cacheTag } from "next/cache";
import { asLink, isFilled, type LinkField } from "@prismicio/client";
import { createClient, PRISMIC_CACHE_TAG } from "@/prismicio";
import { isMissing } from "@/lib/get-page";
import { MARKETS, pathOf, type NavLink, type SiteNav } from "@/lib/site-nav";

/**
 * Everything the header and footer need, from the Settings document. A link
 * to a page that isn't published is left out, so nothing leads nowhere, and it
 * appears by itself once the page is published. Editors previewing a draft or
 * release see those links too, marked `pending`. Works without Settings.
 */
export async function getSiteNav(ref?: string): Promise<SiteNav> {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	const [settings, live] = await Promise.all([
		createClient()
			.getSingle("settings", { ref })
			.catch((error) => {
				if (isMissing(error)) return null;
				throw error;
			}),
		getLivePaths(ref),
	]);

	const toLink = (field: LinkField | undefined): NavLink | null => {
		if (!isFilled.link(field)) return null;
		const href = asLink(field);
		if (!href) return null;
		const link = { href, label: field.text || href };
		if (!href.startsWith("/") || live.includes(pathOf(href))) return link;
		return ref ? { ...link, pending: true } : null;
	};

	const data = settings?.data;
	return {
		menus: (data?.menus ?? []).flatMap((menu) => {
			const links = menu.links.flatMap((item) => {
				const link = toLink(item.link);
				return link ? [{ ...link, description: item.description, heading: item.heading }] : [];
			});
			if (!menu.label || links.length === 0) return [];
			const feature = toLink(menu.feature_link);
			return [
				{
					label: menu.label,
					links,
					feature: feature && { ...feature, text: menu.feature_text, image: menu.feature_image },
				},
			];
		}),
		primary: toLink(data?.primary_action),
		secondary: toLink(data?.secondary_action),
		login: toLink(data?.login_link),
		footer: (data?.footer_links ?? []).flatMap((item) => toLink(item.link) ?? []),
		company: data?.company_details ?? [],
	};
}

/** The markets that have a published page. */
export async function getLiveMarkets(): Promise<NavLink[]> {
	const live = await getLivePaths();
	return MARKETS.filter((market) => live.includes(market.href));
}

/** Pages that live in code. Add each new one, or links to it stay hidden. */
const CODE_PAGES = ["/contact"];

/** True for a filled link that leads somewhere: another site, or a page in `live`. */
export function isLive(field: LinkField, live: string[]): boolean {
	const href = asLink(field);
	return Boolean(href && (!href.startsWith("/") || live.includes(pathOf(href))));
}

/** The address of every published page. */
export async function getLivePaths(ref?: string): Promise<string[]> {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	// `fetch` keeps the response to addresses, without each page's content.
	const documents = await createClient().dangerouslyGetAll({ ref, fetch: "page.uid" });
	return [...CODE_PAGES, ...documents.flatMap((document) => (document.url ? [pathOf(document.url)] : []))];
}
