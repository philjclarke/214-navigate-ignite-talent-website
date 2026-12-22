import { isFilled } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import type { PackageDocument } from "@/prismicio-types";
import type { Offer } from "@/lib/enquiry/options";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PackagePanel } from "@/components/PackagePanel";
import { PageOpening } from "@/components/PageOpening";
import { ShareActions } from "@/components/ShareActions";
import { section, textLink } from "@/components/styles";
import { isTestMode } from "@/lib/mailer";

/** A package: what it is and costs, how it compares, then the enquiry form. */
export function PackagePage({ item, offers }: { item: PackageDocument; offers: Offer[] }) {
	const { name, headline, intro, comparison_heading, comparison_link, options } = item.data;
	const compared = options.filter((option) => option.name && isFilled.richText(option.text));

	return (
		<>
			<Breadcrumbs current={name ?? item.uid} />
			<PageOpening name={name} headline={headline} aside={<PackagePanel item={item} priceOnly />}>
				<PrismicRichText field={intro} />
				{compared.length > 0 && comparison_link && (
					<a href="#compare" className={`${textLink} mt-6 inline-block text-base print:hidden`}>
						{comparison_link}
					</a>
				)}
				<ShareActions />
			</PageOpening>

			{compared.length > 0 && (
				<div id="compare" className="scroll-mt-6 border-t border-ink/15">
					<section className={section}>
						<h2 className="type-heading">{comparison_heading}</h2>
						<div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
							{compared.map((option) => (
								<div key={option.name} className="border-t-4 border-ink pt-5">
									<h3 className="type-subheading">{option.name}</h3>
									<div className="mt-4 prose-ignite max-w-[52ch]">
										<PrismicRichText field={option.text} />
									</div>
								</div>
							))}
						</div>
					</section>
				</div>
			)}

			<div className="bg-mist print:hidden">
				<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
					<h2 className="type-heading lg:col-span-5">Talk to Us</h2>
					<div className="lg:col-span-6 lg:col-start-7">
						<EnquiryForm offers={offers} test={isTestMode("enquiry")} product={item.uid} />
					</div>
				</section>
			</div>
		</>
	);
}
