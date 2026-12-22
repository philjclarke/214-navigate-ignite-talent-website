import type { FC } from "react";
import type { Content } from "@prismicio/client";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { section } from "@/components/styles";

export type ExampleJourneyProps = SliceComponentProps<Content.ExampleJourneySlice>;

/**
 * An illustrative student journey, a frame per stage. The frame with a
 * question is the largest and shows what the student is asked, under the
 * gradient as the journey's progress marker.
 */
const ExampleJourney: FC<ExampleJourneyProps> = ({ slice }) => {
	const { heading, text, frames } = slice.primary;

	return (
		<section data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={section}>
			<h2 className="max-w-[24ch] type-heading">{heading}</h2>
			<p className="mt-10 type-caption font-semibold">Illustrative example</p>
			<div className="mt-1 max-w-[56ch]">
				<PrismicRichText field={text} />
			</div>
			<ol className="mt-8 grid gap-x-6 gap-y-8 lg:flex">
				{frames.map(({ stage, text: action, question, feedback }) => (
					<li key={stage} className={question ? "lg:flex-[2.6]" : "lg:flex-1"}>
						<span aria-hidden className={`block h-1 ${question ? "bg-brand-gradient" : "bg-ink"}`} />
						<h3 className="mt-4 type-subheading">{stage}</h3>
						<p className="mt-2 text-base leading-6">{action}</p>
						{question && (
							<div className="mt-5 border-2 border-ink bg-white p-6 md:p-8">
								<p className="type-subheading">{question}</p>
								{feedback && (
									<div className="mt-5 border-t border-ink/15 pt-5">
										<p className="type-caption font-semibold">Sample feedback</p>
										<p className="mt-1">{feedback}</p>
									</div>
								)}
							</div>
						)}
					</li>
				))}
			</ol>
		</section>
	);
};

export default ExampleJourney;
