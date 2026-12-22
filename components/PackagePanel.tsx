import Link from "next/link";
import type { PackageDocument } from "@/prismicio-types";
import { buttonPrimary, buttonSecondary, textLink } from "@/components/styles";

type Props = {
	item: PackageDocument;
	/** Starts the enquiry form on this market. */
	market?: string;
	/** On the package's own page, which already has its name and introduction. */
	priceOnly?: boolean;
};

/**
 * A package's price, always with the way to ask for a tailored one. Both go to
 * the enquiry form: there is no online checkout yet.
 */
export function PackagePanel({ item, market, priceOnly }: Props) {
	const { name, headline, summary, price, price_note, price_action } = item.data;
	const contact = `/contact?product=${item.uid}${market ? `&market=${market}` : ""}`;

	return (
		<div className={`border-2 border-ink bg-white p-6 md:p-8 ${priceOnly ? "" : "grid gap-x-6 gap-y-8 lg:grid-cols-2 lg:p-10"}`}>
			{!priceOnly && (
				<div>
					<h2 className="type-heading">{name}</h2>
					<p className="mt-4 font-semibold">{headline}</p>
					{summary && <p className="mt-2 max-w-[48ch]">{summary}</p>}
					<Link href={item.url ?? "/"} className={`${textLink} mt-5 inline-block print:hidden`}>
						See what’s included
					</Link>
				</div>
			)}
			<div>
				{price && <p className="type-subheading">{price}</p>}
				{price_note && <p className={price ? "mt-3" : ""}>{price_note}</p>}
				<div className="mt-6 flex flex-wrap gap-4 print:hidden">
					<Link href={contact} className={`${buttonPrimary} max-md:w-full`}>
						Talk to Us
					</Link>
					{price_action && (
						<Link href={`${contact}&interest=tailored-price`} className={`${buttonSecondary} max-md:w-full`}>
							{price_action}
						</Link>
					)}
				</div>
			</div>
		</div>
	);
}
