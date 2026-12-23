"use client";

import { useState } from "react";
import Link from "next/link";
import { CardAction } from "@/components/CardAction";
import { card, cardLink } from "@/components/styles";

type Example = { href: string; market: string; product: string; text: string };

/** Worked examples, which can be narrowed to one market. All show without JavaScript. */
export function ExampleFilter({ examples, markets }: { examples: Example[]; markets: string[] }) {
	const [market, setMarket] = useState<string | null>(null);
	const shown = market ? examples.filter((example) => example.market === market) : examples;

	return (
		<>
			<div role="group" aria-label="Filter by market" className="flex flex-wrap gap-3">
				{[null, ...markets].map((option) => (
					<button
						key={option ?? "all"}
						type="button"
						aria-pressed={market === option}
						onClick={() => setMarket(option)}
						className="min-h-11 cursor-pointer border-2 border-ink px-4 py-2 text-base font-semibold transition-colors duration-200 hover:bg-ink/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ink aria-pressed:bg-ink aria-pressed:text-white motion-reduce:transition-none"
					>
						{option ?? "All"}
					</button>
				))}
			</div>
			<p role="status" className="mt-6 type-caption">
				{shown.length} illustrative {shown.length === 1 ? "example" : "examples"}
			</p>
			<ul className="mt-4 grid gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
				{shown.map((example) => (
					<li key={example.href} className={card}>
						<p className="type-caption">{example.market}</p>
						<h3 className="mt-2 type-subheading">
							<Link href={example.href} className={cardLink}>
								{example.product}
							</Link>
						</h3>
						<p className="mt-4 text-base leading-6">{example.text}</p>
						<CardAction>View campaign</CardAction>
					</li>
				))}
			</ul>
		</>
	);
}
