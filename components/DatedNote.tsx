import { isFilled } from "@prismicio/client";
import { PrismicNextLink } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";
import type { MarketDocument } from "@/prismicio-types";
import { section, textLink } from "@/components/styles";
import { isCurrent } from "@/lib/is-current";

/**
 * A note with figures that go out of date. After its expiry date, or without
 * one, the figures are replaced by the fallback and the official link stays.
 */
export async function DatedNote({ market }: { market: MarketDocument }) {
	const { note_heading, note_text, note_expires, note_fallback, note_link } = market.data;
	const text = (await isCurrent(note_expires)) ? note_text : note_fallback;
	if (!note_heading || !isFilled.richText(text)) return null;

	return (
		<section className={`${section} grid gap-x-6 gap-y-6 lg:grid-cols-12`}>
			<h2 className="type-heading lg:col-span-5">{note_heading}</h2>
			<div className="lg:col-span-6 lg:col-start-7">
				<div className="prose-ignite max-w-[56ch] space-y-5">
					<PrismicRichText field={text} />
				</div>
				{isFilled.link(note_link) && <PrismicNextLink field={note_link} className={`${textLink} mt-6 inline-block`} />}
			</div>
		</section>
	);
}
