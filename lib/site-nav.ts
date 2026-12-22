import type { ImageField, RichTextField } from "@prismicio/client";

/* Navigation types, shared by the loader (lib/get-site-nav.ts) and the
   client-side header. Nothing here may import server-only code. */

export type NavLink = {
	href: string;
	label: string;
	description?: string | null;
	/** The heading this link is grouped under in its menu, if any. */
	heading?: string | null;
	/** Its page isn't published. Only editors' previews include these. */
	pending?: boolean;
};

export type NavMenu = {
	label: string;
	links: NavLink[];
	feature: (NavLink & { text: string | null; image?: ImageField }) | null;
};

export type SiteNav = {
	menus: NavMenu[];
	primary: NavLink | null;
	secondary: NavLink | null;
	login: NavLink | null;
	footer: NavLink[];
	company: RichTextField;
};

/** The four markets, for the not-found page. Names and addresses are the brief's. */
export const MARKETS: NavLink[] = [
	{ href: "/universities", label: "Universities" },
	{ href: "/employers", label: "Employers" },
	{ href: "/apprenticeship-providers", label: "Apprenticeship Providers" },
	{ href: "/corporate-social-value", label: "Corporate Social Value" },
];

/** The four clickable stories. ?product= opens the story for that product. */
export const STORIES_PATH = "/network/student-experience";

/** A link's path, without its query, hash or trailing slash. */
export function pathOf(href: string) {
	return href.split(/[?#]/)[0].replace(/\/$/, "") || "/";
}
