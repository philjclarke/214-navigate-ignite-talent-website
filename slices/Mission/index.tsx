import type { FC } from "react";
import { isFilled, type Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { LiveLinks } from "@/components/LiveLinks";
import { section, textLink } from "@/components/styles";
import { isCurrent } from "@/lib/is-current";

export type MissionProps = SliceComponentProps<Content.MissionSlice>;
type Variation<Name> = { slice: Extract<MissionProps["slice"], { variation: Name }> };

const Mission: FC<MissionProps> = ({ slice }) =>
	slice.variation === "statement" ? <Statement slice={slice} /> : <Question slice={slice} />;

export default Mission;

/**
 * A question from the mission, with room for a dated figure. The figure and
 * its source show only until their expiry date, and never without one.
 */
async function Question({ slice }: Variation<"default">) {
	const { heading, text, figure_text, figure_expires, figure_source, links } = slice.primary;
	const current = await isCurrent(figure_expires);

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
					<LiveLinks links={links} />
				</div>
			</section>
		</div>
	);
}

/** The ambition in large type, with the commitment that goes with it. */
function Statement({ slice }: Variation<"statement">) {
	const { statement, text, links } = slice.primary;

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-ink text-white">
			<section className={section}>
				<p className="max-w-[34ch] type-heading">{statement}</p>
				<div className="mt-8 max-w-[56ch] type-lead">
					<PrismicRichText field={text} />
				</div>
				<LiveLinks links={links} className="mt-8" />
			</section>
		</div>
	);
}
