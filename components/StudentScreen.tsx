"use client";

import { useId, useState } from "react";

export type StudentScreenContent = {
	title: string;
	prompt: string;
	items: { time: string; text: string }[];
	planTitle: string;
	emptyPlan: string;
};

/**
 * What a student would use, on a phone so it can't be mistaken for part of
 * the page. The phone is the one thing on the site with round corners.
 * Ticking an activity adds it to the plan below. Nothing is saved or sent.
 */
export function StudentScreen({ title, prompt, items, planTitle, emptyPlan }: StudentScreenContent) {
	const id = useId();
	const [chosen, setChosen] = useState<string[]>([]);
	const plan = items.filter(({ text }) => chosen.includes(text));

	return (
		<div className="w-full max-w-80 rounded-[2.5rem] bg-ink p-2.5">
			<div className="overflow-hidden rounded-[1.95rem] bg-white">
				<div aria-hidden className="mx-auto mt-3 h-1.5 w-16 rounded-full bg-ink/20" />
				<fieldset className="px-5 pt-5 pb-4">
					<legend className="sr-only">{`${title}. ${prompt}`}</legend>
					<div aria-hidden>
						<p className="type-subheading">{title}</p>
						<p className="mt-1.5 text-base leading-6">{prompt}</p>
					</div>
					<div className="mt-3 divide-y divide-ink/15 border-y border-ink/15">
						{items.map(({ text }) => (
							<label key={text} className="flex cursor-pointer items-center gap-3 py-3 text-base leading-5">
								<input
									type="checkbox"
									checked={chosen.includes(text)}
									onChange={({ target }) =>
										setChosen((now) => (target.checked ? [...now, text] : now.filter((other) => other !== text)))
									}
									className="size-6 shrink-0 accent-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
								/>
								{text}
							</label>
						))}
					</div>
				</fieldset>
				<section aria-labelledby={id} className="bg-mist">
					<div aria-hidden className="h-1 bg-ink/10">
						<div
							className="h-full origin-left bg-brand-gradient transition-transform duration-200 motion-reduce:transition-none"
							style={{ transform: `scaleX(${plan.length / items.length})` }}
						/>
					</div>
					<div className="min-h-60 px-5 pt-4 pb-8">
						<h3 id={id} className="text-base font-bold">
							{planTitle}
						</h3>
						<div aria-live="polite" className="mt-2 text-base leading-5">
							{plan.length === 0 ? (
								<p>{emptyPlan}</p>
							) : (
								<ol className="space-y-2.5">
									{plan.map(({ time, text }) => (
										<li key={text} className="flex animate-drop-in gap-3">
											<span className="w-12 shrink-0 font-semibold tabular-nums">{time}</span>
											{text}
										</li>
									))}
								</ol>
							)}
						</div>
					</div>
				</section>
			</div>
		</div>
	);
}
