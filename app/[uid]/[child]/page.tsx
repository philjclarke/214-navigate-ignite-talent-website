import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isFilled } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import { PrismicRichText } from "@prismicio/react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageOpening } from "@/components/PageOpening";
import { ShareActions } from "@/components/ShareActions";
import { StudentExample } from "@/components/StudentExample";
import { buttonPrimary, section } from "@/components/styles";
import { getOffers, getProduct } from "@/lib/get-catalogue";
import { createClient } from "@/prismicio";

/** A product, at /market/product. */
export default async function ProductPage({ params }: PageProps<"/[uid]/[child]">) {
	const { uid, child } = await params;
	const ref = await getPreviewRef();
	const [product, offers] = await Promise.all([getProduct(uid, child, ref), getOffers(ref)]);
	if (!product) notFound();

	const { market, name, headline, summary, action, scope, measurement } = product.data;
	const marketName = isFilled.contentRelationship(market) ? market.data?.name : null;

	return (
		<>
			<Breadcrumbs trail={[{ href: `/${uid}`, label: marketName ?? uid }]} current={name ?? child} />
			<PageOpening name={name} headline={headline} aside={<StudentExample product={product} />}>
				<p>{summary}</p>
				<Link href={`/contact?product=${child}`} className={`${buttonPrimary} mt-8 text-lg max-md:w-full print:hidden`}>
					{action}
				</Link>
				<ShareActions />
			</PageOpening>

			<div className="border-t border-ink/15">
				<div className={`${section} grid gap-x-6 gap-y-12 lg:grid-cols-2`}>
					<section>
						<h2 className="type-heading">What you buy</h2>
						<div className="mt-5 prose-ignite max-w-[52ch]">
							<PrismicRichText field={scope} />
						</div>
					</section>
					<section>
						<h2 className="type-heading">How we measure it</h2>
						<div className="mt-5 prose-ignite max-w-[52ch]">
							<PrismicRichText field={measurement} />
						</div>
					</section>
				</div>
			</div>

			<div className="bg-mist print:hidden">
				<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
					<h2 className="type-heading lg:col-span-5">{action}</h2>
					<div className="lg:col-span-6 lg:col-start-7">
						<EnquiryForm key={child} offers={offers} product={child} />
					</div>
				</section>
			</div>
		</>
	);
}

export async function generateMetadata({ params }: PageProps<"/[uid]/[child]">): Promise<Metadata> {
	const { uid, child } = await params;
	const product = await getProduct(uid, child, await getPreviewRef());
	if (!product) return {};
	const { meta_title, meta_description, name, summary } = product.data;
	return {
		title: meta_title || `${name} | Ignite Talent`,
		description: meta_description || summary,
		alternates: { canonical: product.url },
	};
}

export async function generateStaticParams() {
	const products = await createClient().getAllByType("product");
	const params = products.flatMap((product) => {
		const market = product.url?.split("/")[1];
		return market ? [{ uid: market, child: product.uid }] : [];
	});
	// Cache Components needs at least one entry. This one is a 404.
	return params.length > 0 ? params : [{ uid: "none", child: "none" }];
}
