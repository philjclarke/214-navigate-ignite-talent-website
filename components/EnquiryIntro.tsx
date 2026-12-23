type Props = {
	/** The heading level that fits under the form's own heading. */
	level?: 2 | 3;
	/** Why to fill in the form, on pages that haven't already said what's on offer. */
	lead?: boolean;
	/** The buyer is asking about a package with a set price, not a campaign to be quoted. */
	priced?: boolean;
};

const CAMPAIGN = [
	"We’ll contact you by email to talk it through.",
	"We’ll agree the audience and the work with you.",
	"You’ll get a proposal with a price.",
];
const PACKAGE = [
	"We’ll contact you by email to talk it through.",
	"We’ll check it suits the vacancies you have.",
	"We’ll confirm the price and what’s included.",
];

/** Beside an enquiry form: why to fill it in, and what to expect afterwards. */
export function EnquiryIntro({ level = 3, lead = false, priced = false }: Props) {
	const Heading = `h${level}` as const;

	return (
		<div className="mt-6 max-w-[44ch]">
			{lead && <p className="type-lead">Tell us who you want to reach and what you’d like to happen. You don’t need a finished brief.</p>}
			<Heading className={`font-bold ${lead ? "mt-8" : ""}`}>What happens next</Heading>
			<ol className="mt-3 divide-y divide-ink/15 border-y border-ink/15">
				{(priced ? PACKAGE : CAMPAIGN).map((step, index) => (
					<li key={step} className="flex gap-4 py-3">
						<span aria-hidden className="w-5 shrink-0 font-heading text-2xl leading-7 font-black">
							{index + 1}
						</span>
						{step}
					</li>
				))}
			</ol>
		</div>
	);
}
