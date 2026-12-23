import Link from "next/link";
import { isFilled } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import type { MarketDocument, PackageDocument } from "@/prismicio-types";
import type { Offer } from "@/lib/enquiry/options";
import { CardAction } from "@/components/CardAction";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DatedNote } from "@/components/DatedNote";
import { PackagePanel } from "@/components/PackagePanel";
import { PageOpening } from "@/components/PageOpening";
import { PhotoOpening } from "@/components/PhotoOpening";
import { EnquirySection } from "@/components/EnquirySection";
import { buttonPrimary, card, cardLink, divider, section } from "@/components/styles";

type Props = { market: MarketDocument; packages: PackageDocument[]; offers: Offer[] };

/** A market: its question, a card for each of its published products, any package it can buy, then an enquiry. */
export function MarketPage({ market, packages, offers }: Props) {
	const { name, headline, intro, photo, photo_focus, products } = market.data;
	const published = products.flatMap(({ product }) =>
		isFilled.contentRelationship(product) && product.url && product.data ? [{ url: product.url, ...product.data }] : [],
	);

	const offered = packages.filter((item) =>
		item.data.markets.some((row) => isFilled.contentRelationship(row.market) && row.market.id === market.id),
	);

	const breadcrumbs = <Breadcrumbs current={name ?? market.uid} />;
	const words = (
		<>
			<PrismicRichText field={intro} />
			<Link href={`/contact?market=${market.uid}`} className={`${buttonPrimary} mt-8 text-lg max-md:w-full print:hidden`}>
				Request a proposal
			</Link>
		</>
	);

	return (
		<>
			{isFilled.image(photo) ? (
				<PhotoOpening name={name} headline={headline} photo={photo} keep={photo_focus} breadcrumbs={breadcrumbs}>
					{words}
				</PhotoOpening>
			) : (
				<>
					{breadcrumbs}
					<PageOpening name={name} headline={headline}>
						{words}
					</PageOpening>
				</>
			)}
			{published.length > 0 && (
				<div className="bg-mist">
					<ul className={`${section} grid gap-5 md:grid-cols-2 md:gap-6`}>
						{published.map((product) => (
							<li key={product.url} className={`${card} only:md:col-span-2`}>
								<h2 className="type-subheading">
									<Link href={product.url} className={cardLink}>
										{product.name}
									</Link>
								</h2>
								<p className="mt-4 font-semibold">{product.headline}</p>
								<p className="mt-2 max-w-[56ch]">{product.summary}</p>
								<CardAction>View campaign</CardAction>
							</li>
						))}
					</ul>
				</div>
			)}
			<DatedNote market={market} />
			{offered.length > 0 && (
				<div className={market.data.note_heading ? divider : undefined}>
					<div className={`${section} space-y-6`}>
						{offered.map((item) => (
							<PackagePanel key={item.id} item={item} market={market.uid} />
						))}
					</div>
				</div>
			)}
			<EnquirySection heading="What would you like to achieve?" offers={offers} market={market.uid} />
		</>
	);
}
