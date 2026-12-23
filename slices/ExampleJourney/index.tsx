import type { FC } from "react";
import type { Content } from "@prismicio/client";
import { getPreviewRef, PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { CampaignExample } from "@/components/CampaignExample";
import { infoBlock, section, textLink } from "@/components/styles";
import { getLivePaths, isLive } from "@/lib/get-site-nav";

export type ExampleJourneyProps = SliceComponentProps<Content.ExampleJourneySlice>;
type Variation<Name> = { slice: Extract<ExampleJourneyProps["slice"], { variation: Name }> };

const ExampleJourney: FC<ExampleJourneyProps> = ({ slice }) =>
	slice.variation === "campaign" ? <Campaign slice={slice} /> : <Walkthrough slice={slice} />;

export default ExampleJourney;

/** What a campaign does, beside an example of one from start to finish. */
async function Campaign({ slice }: Variation<"campaign">) {
	const { heading, text, title, steps, result } = slice.primary;
	const live = await getLivePaths(await getPreviewRef());
	const links = slice.primary.links.filter(({ link }) => isLive(link, live));

	return (
		<section
			data-slice-type={slice.slice_type}
			data-slice-variation={slice.variation}
			className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}
		>
			<div className="lg:col-span-5">
				<h2 className="type-heading">{heading}</h2>
				<div className="mt-6 max-w-[44ch] space-y-4 type-lead">
					<PrismicRichText field={text} />
				</div>
				{links.map(({ link }) => (
					<PrismicNextLink key={link.text} field={link} className={`${textLink} mt-6 inline-block`} />
				))}
			</div>
			<div className="lg:col-span-6 lg:col-start-7">
				<CampaignExample title={title} steps={steps} result={result} />
			</div>
		</section>
	);
}

/** Each student screen beside the decision the buyer makes. */
async function Walkthrough({ slice }: Variation<"walkthrough">) {
	const { text, frames } = slice.primary;
	const live = await getLivePaths(await getPreviewRef());
	const links = slice.primary.links.filter(({ link }) => isLive(link, live));

	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={`${section} pt-0! md:pt-0!`}>
			<p className="type-caption font-semibold">Illustrative example</p>
			<div className="mt-1 max-w-[56ch] type-lead">
				<PrismicRichText field={text} />
			</div>
			<ol className="mt-10 space-y-12 md:space-y-16">
				{frames.map(({ stage, text: action, question, feedback, decision }) => (
					<li key={stage} className={infoBlock}>
						<h2 className="type-heading">{stage}</h2>
						<div className="mt-6 grid gap-x-6 gap-y-8 lg:grid-cols-12">
							<div className="border-2 border-ink bg-white p-6 md:p-8 lg:col-span-7">
								<h3 className="type-caption font-semibold">The student</h3>
								<p className="mt-2 type-subheading">{action}</p>
								{question && <p className="mt-5 border-t border-ink/15 pt-5">{question}</p>}
								{feedback && (
									<>
										<p className="mt-5 type-caption font-semibold">Sample feedback</p>
										<p className="mt-1">{feedback}</p>
									</>
								)}
							</div>
							<div className="lg:col-span-4 lg:col-start-9 lg:pt-8">
								<h3 className="type-caption font-semibold">Your decision</h3>
								<p className="mt-2 type-subheading">{decision}</p>
							</div>
						</div>
					</li>
				))}
			</ol>
			{links.length > 0 && (
				<ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3">
					{links.map(({ link }) => (
						<li key={link.text}>
							<PrismicNextLink field={link} className={textLink} />
						</li>
					))}
				</ul>
			)}
		</section>
	);
}
