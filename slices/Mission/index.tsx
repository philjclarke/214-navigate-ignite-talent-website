import type { FC } from "react";
import { isFilled, type Content } from "@prismicio/client";
import { getPreviewRef, PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { section, textLink } from "@/components/styles";
import { getLivePaths, isLive } from "@/lib/get-site-nav";
import { isCurrent } from "@/lib/is-current";

export type MissionProps = SliceComponentProps<Content.MissionSlice>;

/**
 * A question from the mission, with room for a dated figure. The figure and
 * its source show only until their expiry date, and never without one.
 */
const Mission: FC<MissionProps> = async ({ slice }) => {
	const { heading, text, figure_text, figure_expires, figure_source } = slice.primary;
	const [live, current] = await Promise.all([getLivePaths(await getPreviewRef()), isCurrent(figure_expires)]);
	const links = slice.primary.links.filter(({ link }) => isLive(link, live));

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-ink text-white">
			<section className={`${section} grid gap-x-6 gap-y-8 lg:grid-cols-12`}>
				<h2 className="type-heading lg:col-span-6">{heading}</h2>
				<div className="max-w-[56ch] space-y-6 lg:col-span-5 lg:col-start-8">
					{current && isFilled.richText(figure_text) && (
						<div>
							<PrismicRichText field={figure_text} />
							{isFilled.link(figure_source) && (
								<p className="mt-2 type-caption">
									<PrismicNextLink field={figure_source} className={textLink} />
								</p>
							)}
						</div>
					)}
					<PrismicRichText field={text} />
					{links.length > 0 && (
						<ul className="flex flex-wrap gap-x-8 gap-y-3">
							{links.map(({ link }) => (
								<li key={link.text}>
									<PrismicNextLink field={link} className={textLink} />
								</li>
							))}
						</ul>
					)}
				</div>
			</section>
		</div>
	);
};

export default Mission;
