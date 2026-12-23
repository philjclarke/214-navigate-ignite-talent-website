import type { FC } from "react";
import { isFilled, type Content, type DateField, type LinkField } from "@prismicio/client";
import { getPreviewRef, PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { ShortDate } from "@/components/ShortDate";
import { section, textLink } from "@/components/styles";
import { getLivePaths, isLive } from "@/lib/get-site-nav";

export type PointsProps = SliceComponentProps<Content.PointsSlice>;
type Variation<Name> = { slice: Extract<PointsProps["slice"], { variation: Name }> };

const Points: FC<PointsProps> = ({ slice }) =>
	slice.variation === "timeline" ? <Timeline slice={slice} /> : <PointList slice={slice} />;

export default Points;

const COLUMNS: Record<number, string> = { 2: "md:grid-cols-2", 3: "lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" };

/** Short points side by side. The heading says whose they are, and the source where to check. */
async function PointList({ slice }: Variation<"default">) {
	const { heading, text, points, source, checked } = slice.primary;
	const live = await getLivePaths(await getPreviewRef());

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="border-t border-ink/15">
			<section className={section}>
				{heading && <h2 className="max-w-[24ch] type-heading">{heading}</h2>}
				{isFilled.richText(text) && (
					<div className="mt-4 max-w-[56ch]">
						<PrismicRichText field={text} />
					</div>
				)}
				<ul className={`grid gap-x-6 gap-y-10 ${heading ? "mt-10 md:mt-12" : ""} ${COLUMNS[points.length] ?? "lg:grid-cols-3"}`}>
					{points.map((point) => {
						const Heading = heading ? "h3" : "h2";
						return (
							<li key={point.heading} className="border-t-4 border-ink pt-5">
								<Heading className="type-subheading">{point.heading}</Heading>
								{isFilled.richText(point.text) && (
									<div className="mt-3 max-w-[48ch] space-y-4">
										<PrismicRichText field={point.text} />
									</div>
								)}
								{isLive(point.link, live) && <PrismicNextLink field={point.link} className={`${textLink} mt-4 inline-block`} />}
							</li>
						);
					})}
				</ul>
				<Checked source={source} date={checked} />
			</section>
		</div>
	);
}

/** Dated events, oldest first. Each says whose step it was and links to its source. */
function Timeline({ slice }: Variation<"timeline">) {
	const { heading, text, events, checked } = slice.primary;

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="border-t border-ink/15">
			<section className={section}>
				<h2 className="type-heading">{heading}</h2>
				{isFilled.richText(text) && (
					<div className="mt-4 max-w-[56ch]">
						<PrismicRichText field={text} />
					</div>
				)}
				<ol className="mt-10 md:mt-12 border-b border-ink/15">
					{events.map(({ date, by, text: event, source }) => (
						<li key={event} className="grid gap-x-6 gap-y-1 border-t border-ink/15 py-5 lg:grid-cols-12">
							<p className="lg:col-span-4">
								{date && <ShortDate date={date} className="block font-semibold" />}
								<span className="type-caption">{by}</span>
							</p>
							<div className="max-w-[56ch] lg:col-span-8">
								<p>{event}</p>
								{isFilled.link(source) && <PrismicNextLink field={source} className={`${textLink} mt-1 inline-block type-caption`} />}
							</div>
						</li>
					))}
				</ol>
				<Checked date={checked} />
			</section>
		</div>
	);
}

function Checked({ source, date }: { source?: LinkField; date: DateField }) {
	const hasSource = isFilled.link(source);
	if (!hasSource && !date) return null;
	return (
		<p className="mt-8 flex flex-wrap gap-x-6 gap-y-1 type-caption">
			{hasSource && <PrismicNextLink field={source} className={textLink} />}
			{date && (
				<span>
					Last checked <ShortDate date={date} />
				</span>
			)}
		</p>
	);
}
