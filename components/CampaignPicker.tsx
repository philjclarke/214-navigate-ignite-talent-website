"use client";

import { useState } from "react";
import { EnquiryForm } from "@/components/EnquiryForm";
import { EnquiryIntro } from "@/components/EnquiryIntro";
import { buttonPrimary, infoBlock, section } from "@/components/styles";
import type { Offer } from "@/lib/enquiry/options";

type Props = {
	groups: { name: string; note: string | null; components: string[] }[];
	checksHeading: string | null;
	checks: string[];
	enquiryHeading: string | null;
	offers: Offer[];
	/** The enquiry form is in test mode. */
	test: boolean;
};

export function CampaignPicker({ groups, checksHeading, checks, enquiryHeading, offers, test }: Props) {
	const [chosen, setChosen] = useState<string[]>([]);
	// In the page's order, whatever order they were ticked in.
	const plan = groups.flatMap((group) => group.components).filter((name) => chosen.includes(name));

	return (
		<>
			<div className={`${section} grid gap-x-6 gap-y-12 pt-0! md:pt-0! lg:grid-cols-12`}>
				<div className="space-y-12 lg:col-span-7">
					{groups.map((group) =>
						group.components.length > 0 ? (
							<fieldset key={group.name} className={infoBlock}>
								<legend className="sr-only">{group.name}</legend>
								<h2 aria-hidden className="type-subheading">
									{group.name}
								</h2>
								{group.note && <p className="mt-2">{group.note}</p>}
								<div className="mt-3 divide-y divide-ink/15">
									{group.components.map((name) => (
										<label key={name} className="flex cursor-pointer items-center gap-4 py-3.5">
											<input
												type="checkbox"
												checked={chosen.includes(name)}
												onChange={(event) =>
													setChosen(event.target.checked ? [...chosen, name] : chosen.filter((item) => item !== name))
												}
												className="size-6 shrink-0 accent-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
											/>
											{name}
										</label>
									))}
								</div>
							</fieldset>
						) : (
							<div key={group.name} className={infoBlock}>
								<h2 className="type-subheading">{group.name}</h2>
								{group.note && <p className="mt-2">{group.note}</p>}
							</div>
						),
					)}
				</div>

				<div className="lg:col-span-4 lg:col-start-9">
					<section className="border-2 border-ink bg-white p-6 md:p-7 lg:sticky lg:top-6">
						<h2 className="type-subheading">Your campaign plan</h2>
						<div role="status">
							{plan.length === 0 ? (
								<p className="mt-3">Nothing selected yet.</p>
							) : (
								<ul className="mt-3 list-disc space-y-1 pl-5">
									{plan.map((name) => (
										<li key={name}>{name}</li>
									))}
								</ul>
							)}
						</div>
						{plan.length > 0 && checks.length > 0 && (
							<div className="mt-5 border-t border-ink/15 pt-5 text-base leading-6">
								<h3 className="font-semibold">{checksHeading}</h3>
								<ul className="mt-2 list-disc space-y-1 pl-5">
									{checks.map((check) => (
										<li key={check}>{check}</li>
									))}
								</ul>
							</div>
						)}
						<a href="#enquire" className={`${buttonPrimary} mt-6 w-full print:hidden`}>
							Request a proposal
						</a>
					</section>
				</div>
			</div>

			<div id="enquire" className="bg-mist print:hidden">
				<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
					<div className="lg:col-span-5">
						<h2 className="type-heading">{enquiryHeading}</h2>
						{plan.length > 0 && (
							<p className="mt-5 max-w-[40ch]">
								<strong>Your campaign plan:</strong> {plan.join("; ")}.
							</p>
						)}
						<EnquiryIntro />
					</div>
					<div className="lg:col-span-6 lg:col-start-7">
						<EnquiryForm offers={offers} test={test} plan={plan.join("; ")} />
					</div>
				</section>
			</div>
		</>
	);
}
