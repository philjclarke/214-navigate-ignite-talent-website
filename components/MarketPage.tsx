import Link from "next/link";
import { isFilled } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import type { MarketDocument, PackageDocument } from "@/prismicio-types";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { DatedNote } from "@/components/DatedNote";
import { PackagePanel } from "@/components/PackagePanel";
import { PageOpening } from "@/components/PageOpening";
import { card, cardLink, section } from "@/components/styles";

/** A market: its question, a card for each of its published products, then any package it can buy. */
export function MarketPage({ market, packages }: { market: MarketDocument; packages: PackageDocument[] }) {
	const { name, headline, intro, products } = market.data;
	const published = products.flatMap(({ product }) =>
		isFilled.contentRelationship(product) && product.url && product.data ? [{ url: product.url, ...product.data }] : [],
	);

	const offered = packages.filter((item) =>
		item.data.markets.some((row) => isFilled.contentRelationship(row.market) && row.market.id === market.id),
	);

	return (
		<>
			<Breadcrumbs current={name ?? market.uid} />
			<PageOpening name={name} headline={headline}>
				<PrismicRichText field={intro} />
			</PageOpening>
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
							</li>
						))}
					</ul>
				</div>
			)}
			<DatedNote market={market} />
			{offered.length > 0 && (
				<div className={`${section} space-y-6 ${market.data.note_heading ? "pt-0! md:pt-0!" : ""}`}>
					{offered.map((item) => (
						<PackagePanel key={item.id} item={item} market={market.uid} />
					))}
				</div>
			)}
		</>
	);
}
