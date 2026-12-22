import Link from "next/link";
import { isFilled } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import type { MarketDocument } from "@/prismicio-types";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PageOpening } from "@/components/PageOpening";
import { card, cardLink, section } from "@/components/styles";

/** A market: its question, then a card for each of its published products. */
export function MarketPage({ market }: { market: MarketDocument }) {
	const { name, headline, intro, products } = market.data;
	const published = products.flatMap(({ product }) =>
		isFilled.contentRelationship(product) && product.url && product.data ? [{ url: product.url, ...product.data }] : [],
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
							<li key={product.url} className={card}>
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
		</>
	);
}
