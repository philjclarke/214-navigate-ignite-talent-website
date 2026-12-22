import type { RichTextField } from "@prismicio/client";

export type StoryStep = {
	title: string;
	text: RichTextField;
	facts: { label: string; value: string }[];
	options: { text: string; feedback: string | null }[];
	buyerNote: string | null;
	/** Shown only to buyers of these products. Empty means everyone. */
	products: string[];
};

/** A clickable student story, one for each market. */
export type Story = { href: string; market: string; title: string; steps: StoryStep[] };
