import { Suspense } from "react";
import { getPreviewRef } from "@prismicio/next";
import { EnquiryForm } from "@/components/EnquiryForm";
import { EnquiryIntro } from "@/components/EnquiryIntro";
import { container, gradientLine, openingSpace } from "@/components/styles";
import { getOffers } from "@/lib/get-catalogue";
import { isTestMode } from "@/lib/mailer";
import { pageMetadata } from "@/lib/page-metadata";

/*
 * The enquiry page, with the brief's copy. A link can choose the product or
 * the market: /contact?product=clearing-recruitment, /contact?market=employers.
 */

export const metadata = pageMetadata({
	path: "/contact",
	title: "Contact | Ignite Talent",
	description: "Tell us what you’d like to achieve with college students and request a proposal for a campaign.",
});

export default function ContactPage({ searchParams }: PageProps<"/contact">) {
	return (
		<div className={`${container} ${openingSpace} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
			<div className="lg:col-span-5">
				<h1 className="type-title">What would you like to achieve?</h1>
				<span aria-hidden className={`mt-7 ${gradientLine}`} />
				<EnquiryIntro level={2} lead />
			</div>
			<div className="min-h-[60rem] lg:col-span-6 lg:col-start-7">
				<Suspense>
					<PreselectedForm searchParams={searchParams} />
				</Suspense>
			</div>
		</div>
	);
}

async function PreselectedForm({ searchParams }: Pick<PageProps<"/contact">, "searchParams">) {
	const { product, market } = await searchParams;
	const offers = await getOffers(await getPreviewRef());
	const one = (value: string | string[] | undefined) => (typeof value === "string" ? value : undefined);
	// Keyed, so following another product's link starts the form afresh.
	return <EnquiryForm key={`${product}:${market}`} offers={offers} test={isTestMode("enquiry")} product={one(product)} market={one(market)} />;
}
