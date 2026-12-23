"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PrismicRichText } from "@prismicio/react";
import { CardAction } from "@/components/CardAction";
import { buttonPrimary, buttonSecondary, card, textLink } from "@/components/styles";
import type { Story } from "@/lib/story";

type Product = { id: string; market: string; name: string };
type Props = { stories: Story[]; product?: Product };

/** Opens the story for the product in the address, if there is one. */
export function StoryPlayerForProduct({ stories, products }: { stories: Story[]; products: Product[] }) {
	const id = useSearchParams().get("product");
	const product = products.find((item) => item.id === id);
	return <StoryPlayer key={product?.id} stories={stories} product={product} />;
}

/**
 * The student stories: choose one, then step through it with Back, Next and
 * Restart. Nothing is sent or saved. Moving between steps puts focus on the
 * step's heading, so keyboard and screen reader users follow along.
 */
export function StoryPlayer({ stories, product }: Props) {
	const [href, setHref] = useState(() => stories.find((story) => story.href === `/${product?.market}`)?.href ?? stories[0].href);
	const [index, setIndex] = useState(0);
	const [answers, setAnswers] = useState<Record<string, number>>({});
	const heading = useRef<HTMLHeadingElement>(null);
	const moved = useRef(false);

	useEffect(() => {
		if (moved.current) heading.current?.focus();
		moved.current = false;
	}, [href, index]);

	const story = stories.find((item) => item.href === href)!;
	const own = product && `/${product.market}` === href ? product : undefined;
	const steps = story.steps.filter((step) => step.products.length === 0 || (own && step.products.includes(own.id)));
	const step = steps[index];
	const answer = answers[index];
	const isLast = index === steps.length - 1;

	function go(to: number) {
		moved.current = true;
		setIndex(to);
	}

	function start(from: string) {
		moved.current = from !== href || index !== 0;
		setAnswers({});
		setHref(from);
		setIndex(0);
	}

	return (
		<>
			<ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
				{stories.map((item) => (
					<li key={item.href} className={card} data-selected={item.href === href || undefined}>
						<p className="type-caption">{item.market}</p>
						<h2 className="mt-2 type-subheading">
							<button
								type="button"
								aria-pressed={item.href === href}
								onClick={() => start(item.href)}
								className="cursor-pointer text-left decoration-2 underline-offset-4 group-hover:underline before:absolute before:inset-0 focus-visible:outline-none focus-visible:before:outline-3 focus-visible:before:outline-offset-3 focus-visible:before:outline-ink"
							>
								{item.title}
							</button>
						</h2>
						<CardAction down>{item.href === href ? "Showing below" : "Try this story"}</CardAction>
					</li>
				))}
			</ul>

			<div className="mt-12 grid gap-x-6 gap-y-10 lg:grid-cols-12">
				<div className="lg:col-span-8">
					<p className="type-caption">
						<strong>Illustrative example.</strong> The details are fictional and nothing is sent.
					</p>
					<div className="mt-3 border-2 border-ink bg-white">
						<div aria-hidden className="h-1.5 bg-mist">
							<div className="h-full bg-brand-gradient" style={{ width: `${((index + 1) / steps.length) * 100}%` }} />
						</div>
						<div className="p-6 md:p-10">
							<p className="type-caption">
								Step {index + 1} of {steps.length}
							</p>
							<h3 ref={heading} tabIndex={-1} className="mt-2 type-heading focus:outline-none">
								{step.title}
							</h3>
							<div className="mt-4 max-w-[60ch] space-y-4">
								<PrismicRichText field={step.text} />
							</div>
							{step.facts.length > 0 && (
								<dl className="mt-6 divide-y divide-ink/15 border-y border-ink/15">
									{step.facts.map((fact) => (
										<div key={fact.label} className="flex flex-wrap justify-between gap-x-6 py-3">
											<dt>{fact.label}</dt>
											<dd className="font-semibold tabular-nums">{fact.value}</dd>
										</div>
									))}
								</dl>
							)}
							{step.options.length > 0 && (
								<fieldset key={`${href}-${index}`} className="mt-6 space-y-3">
									<legend className="sr-only">{step.title}</legend>
									{step.options.map((option, position) => (
										<label
											key={option.text}
											className="flex cursor-pointer items-start gap-4 border-2 border-ink/50 p-4 hover:border-ink has-checked:border-ink has-checked:bg-mist"
										>
											<input
												type="radio"
												name="answer"
												checked={answer === position}
												onChange={() => setAnswers({ ...answers, [index]: position })}
												className="mt-0.5 size-6 shrink-0 accent-ink focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink"
											/>
											{option.text}
										</label>
									))}
								</fieldset>
							)}
							<div role="status">
								{answer !== undefined && step.options[answer]?.feedback && (
									<p className="mt-6 max-w-[60ch] border-l-4 border-ink pl-5">{step.options[answer].feedback}</p>
								)}
							</div>
							<div className="mt-8 flex flex-wrap items-center gap-4">
								{index > 0 && (
									<button type="button" onClick={() => go(index - 1)} className={`${buttonSecondary} cursor-pointer`}>
										Back
									</button>
								)}
								{!isLast && (
									<button type="button" onClick={() => go(index + 1)} className={`${buttonPrimary} cursor-pointer`}>
										Next
									</button>
								)}
								{index > 0 && (
									<button type="button" onClick={() => start(href)} className={`${textLink} min-h-11 cursor-pointer px-2`}>
										Restart
									</button>
								)}
							</div>
						</div>
					</div>
					<Link href={own ? `${href}/${own.id}` : href} className={`${textLink} mt-6 inline-block`}>
						Return to {own?.name ?? story.market}
					</Link>
				</div>
				{step.buyerNote && (
					<div className="lg:col-span-3 lg:col-start-10 lg:pt-8">
						<h3 className="type-subheading">What the buyer sees</h3>
						<p className="mt-3">{step.buyerNote}</p>
					</div>
				)}
			</div>
		</>
	);
}
