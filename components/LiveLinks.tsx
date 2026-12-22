import type { LinkField } from "@prismicio/client";
import { getPreviewRef, PrismicNextLink } from "@prismicio/next";
import { textLink } from "@/components/styles";
import { getLivePaths, isLive } from "@/lib/get-site-nav";

/** A row of links, without any whose page isn't published. */
export async function LiveLinks({ links, className = "" }: { links: readonly { link: LinkField }[]; className?: string }) {
	const live = await getLivePaths(await getPreviewRef());
	const shown = links.filter(({ link }) => isLive(link, live));
	if (shown.length === 0) return null;

	return (
		<ul className={`flex flex-wrap gap-x-8 gap-y-3 ${className}`}>
			{shown.map(({ link }) => (
				<li key={link.text}>
					<PrismicNextLink field={link} className={textLink} />
				</li>
			))}
		</ul>
	);
}
