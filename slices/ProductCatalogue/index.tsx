import type { FC } from "react";
import Link from "next/link";
import { asText, type Content } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import type { SliceComponentProps } from "@prismicio/react";
import { CardAction } from "@/components/CardAction";
import { card, cardLink, section } from "@/components/styles";
import { getCatalogue } from "@/lib/get-catalogue";

export type ProductCatalogueProps = SliceComponentProps<Content.ProductCatalogueSlice>;

/** Every published product, grouped by the market that buys it. */
const ProductCatalogue: FC<ProductCatalogueProps> = async ({ slice }) => {
	const groups = await getCatalogue(await getPreviewRef());
	const { heading } = slice.primary;
	const [Group, Name] = heading ? (["h3", "h4"] as const) : (["h2", "h3"] as const);

	return (
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className="bg-mist">
			<section className={`${section} space-y-16 md:space-y-28`}>
				{heading && <h2 className="type-heading">{heading}</h2>}
				{groups.map((group) => (
					<div key={group.href}>
						<Group className="type-heading">
							<Link href={group.href} className="decoration-4 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current">
								{group.name}
							</Link>
						</Group>
						<ul className="mt-8 grid gap-5 md:mt-10 md:grid-cols-2 md:gap-6">
							{group.products.map(({ id, url, data }) => (
								<li key={id} className={`${card} only:md:col-span-2`}>
									<Name className="type-subheading">
										<Link href={url ?? "/"} className={cardLink}>
											{data.name}
										</Link>
									</Name>
									<p className="mt-4 max-w-[56ch] font-semibold">{data.headline}</p>
									<p className="mt-5 type-caption font-semibold">Illustrative example</p>
									<p className="mt-1 max-w-[60ch] text-base leading-6">{asText(data.example)}</p>
									<CardAction>View campaign</CardAction>
								</li>
							))}
						</ul>
					</div>
				))}
			</section>
		</div>
	);
};

export default ProductCatalogue;
