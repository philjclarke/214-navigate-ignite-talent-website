import type { FC } from "react";
import { isFilled, type Content } from "@prismicio/client";
import { getPreviewRef, PrismicNextLink } from "@prismicio/next";
import { PrismicRichText, type SliceComponentProps } from "@prismicio/react";
import { PackagePanel } from "@/components/PackagePanel";
import { divider, section, textLink } from "@/components/styles";
import { getPackages } from "@/lib/get-catalogue";
import { getLivePaths, isLive } from "@/lib/get-site-nav";

export type BuyingOptionsProps = SliceComponentProps<Content.BuyingOptionsSlice>;

/**
 * Ways to buy, then each published package with its price. An option that
 * links to a page is left out until that page is published.
 */
const BuyingOptions: FC<BuyingOptionsProps> = async ({ slice }) => {
	const ref = await getPreviewRef();
	const [packages, live] = await Promise.all([getPackages(ref), getLivePaths(ref)]);
	const { heading, options } = slice.primary;
	const shown = options.filter(({ name, link }) => name && (!isFilled.link(link) || isLive(link, live)));
	const Name = heading ? "h3" : "h2";

	return (
		// Without a heading it carries on from the page's opening.
		<div data-slice-type={slice.slice_type} data-slice-variation={slice.variation} className={heading ? divider : undefined}>
			<section className={`${section} ${heading ? "" : "pt-0! md:pt-0!"}`}>
				{heading && <h2 className="mb-10 type-heading md:mb-12">{heading}</h2>}
				<div className="grid gap-x-6 gap-y-10 md:grid-cols-2">
					{shown.map(({ name, text, link }) => (
						<div key={name} className="border-t-4 border-ink pt-5">
							<Name className="type-subheading">{name}</Name>
							<div className="mt-4 prose-ignite max-w-[56ch]">
								<PrismicRichText field={text} />
							</div>
							{isFilled.link(link) && <PrismicNextLink field={link} className={`${textLink} mt-5 inline-block`} />}
						</div>
					))}
				</div>
				{packages.map((item) => (
					<div key={item.id} className="mt-12 md:mt-16">
						<PackagePanel item={item} />
					</div>
				))}
			</section>
		</div>
	);
};

export default BuyingOptions;
