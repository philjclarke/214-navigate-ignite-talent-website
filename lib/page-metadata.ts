import type { Metadata } from "next";
import { isFilled, type ImageField } from "@prismicio/client";

type Page = {
	/** The page's address, which is also its canonical link. */
	path: string;
	title: string;
	description?: string | null;
	/** An image chosen in Prismic, used instead of the card made from the headline. */
	image?: ImageField;
};

/** The search result and social card for a page. */
export function pageMetadata({ path, title, description, image }: Page): Metadata {
	const card = isFilled.image(image)
		? { url: image.url, width: image.dimensions.width, height: image.dimensions.height, alt: image.alt ?? "" }
		: { url: `/social-card${path === "/" ? "" : path}`, width: 1200, height: 630, alt: "Ignite Talent, powered by Navigate" };
	return {
		title,
		...(description && { description }),
		alternates: { canonical: path },
		openGraph: {
			type: "website",
			siteName: "Ignite Talent",
			locale: "en_GB",
			url: path,
			title: title.replace(/ \| Ignite Talent$/, ""),
			...(description && { description }),
			images: [card],
		},
		twitter: { card: "summary_large_image" },
	};
}
