import type { FC } from "react";
import { isFilled, type Content } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { LiveLinks } from "@/components/LiveLinks";
import { section, textLink } from "@/components/styles";
import { isCurrent } from "@/lib/is-current";

export type StudentQuestionProps = SliceComponentProps<Content.StudentQuestionSlice>;

/**
 * What a national figure means, beside one student's question. The figure
 * shows only until its expiry date, and never without one; the fallback takes
 * its place. The answer opens without JavaScript.
 */
const StudentQuestion: FC<StudentQuestionProps> = async ({ slice }) => {
	const { figure_text, figure_expires, figure_source, fallback, question, prompt, answer_heading, answer, answer_note, links } =
		slice.primary;
	const showFigure = isFilled.richText(figure_text) && (await isCurrent(figure_expires));

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="border-t border-ink/15">
			<section className={`${section} grid gap-x-6 gap-y-12 lg:grid-cols-12`}>
				<div className="lg:col-span-5">
					<div className="max-w-[48ch] space-y-5 type-lead">
						<PrismicRichText field={showFigure ? figure_text : fallback} />
					</div>
					{showFigure && isFilled.link(figure_source) && (
						<p className="mt-4 type-caption">
							<PrismicNextLink field={figure_source} className={textLink} />
						</p>
					)}
					<LiveLinks links={links} className="mt-8" />
				</div>
				<div className="lg:col-span-6 lg:col-start-7">
					<div className="border-2 border-ink bg-white p-6 md:p-8">
						<h2 className="type-heading">{question}</h2>
						<details className="group mt-6 border-t border-ink/15 pt-5">
							<summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
								{prompt}
								<svg
									aria-hidden
									viewBox="0 0 14 14"
									className="size-4 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
								>
									<path d="M1 4l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" />
								</svg>
							</summary>
							<h3 className="mt-4 type-subheading">{answer_heading}</h3>
							<dl className="mt-4 divide-y divide-ink/15 border-y border-ink/15">
								{answer.map(({ label, text }) => (
									<div key={label} className="gap-x-6 py-3.5 sm:grid sm:grid-cols-[9rem_1fr]">
										<dt className="font-semibold">{label}</dt>
										<dd>{text}</dd>
									</div>
								))}
							</dl>
							<p className="mt-5">{answer_note}</p>
						</details>
					</div>
					<p className="mt-4 type-caption font-semibold">Illustrative example</p>
				</div>
			</section>
		</div>
	);
};

export default StudentQuestion;
