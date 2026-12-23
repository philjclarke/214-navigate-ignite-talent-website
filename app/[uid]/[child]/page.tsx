import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isFilled } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import { PrismicRichText, SliceZone } from "@prismicio/react";
import { CardAction } from "@/components/CardAction";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CampaignExample } from "@/components/CampaignExample";
import { EnquirySection } from "@/components/EnquirySection";
import { PageOpening } from "@/components/PageOpening";
import { ShareActions } from "@/components/ShareActions";
import { StudentExample } from "@/components/StudentExample";
import { buttonPrimary, card, cardLink, section, textLink } from "@/components/styles";
import { getCatalogue, getOffers, getProduct } from "@/lib/get-catalogue";
import { getPageAt } from "@/lib/get-page";
import { pageMetadata } from "@/lib/page-metadata";
import { getLivePaths } from "@/lib/get-site-nav";
import { STORIES_PATH } from "@/lib/site-nav";
import { components } from "@/slices";
import { createClient } from "@/prismicio";

/** A product, at /market/product, or a page inside another, such as /how-it-works/campaigns. */
export default async function ChildPage({ params }: PageProps<"/[uid]/[child]">) {
	const { uid, child } = await params;
	const ref = await getPreviewRef();
	const [product, offers] = await Promise.all([getProduct(uid, child, ref), getOffers(ref)]);
	if (!product) return <NestedPage uid={uid} child={child} />;
	const catalogue = await getCatalogue(ref);
	const others = (catalogue.find(({ href }) => href === `/${uid}`)?.products ?? []).filter((item) => item.id !== product.id);
	const hasStories = (await getLivePaths(ref)).includes(STORIES_PATH);

	const { market, name, headline, summary, action, scope, measurement } = product.data;
	const marketName = isFilled.contentRelationship(market) ? market.data?.name : null;

	return (
		<>
			<Breadcrumbs trail={[{ href: `/${uid}`, label: marketName ?? uid }]} current={name ?? child} />
			<PageOpening name={name} headline={headline} aside={
					// Missing, not empty, on a product last published before the field existed.
					product.data.campaign_steps?.length ? (
						<CampaignExample
							title={product.data.campaign_title}
							steps={product.data.campaign_steps}
							result={product.data.campaign_result}
						/>
					) : (
						<>
							<StudentExample product={product} />
							{hasStories && (
								<Link href={`${STORIES_PATH}?product=${child}`} className={`${textLink} mt-5 inline-block print:hidden`}>
									Experience it as a student
								</Link>
							)}
						</>
					)
				}
			>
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

			<EnquirySection heading={action} offers={offers} product={child} />

			{others.length > 0 && (
				<section className={`${section} print:hidden`}>
					<h2 className="type-heading">Other campaigns</h2>
					<ul className={`mt-10 grid gap-5 md:mt-12 md:gap-6 ${others.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
						{others.map(({ id, url, data }) => (
							<li key={id} className={card}>
								<h3 className="type-subheading">
									<Link href={url!} className={cardLink}>
										{data.name}
									</Link>
								</h3>
								<p className="mt-3">{data.headline}</p>
								<CardAction>View campaign</CardAction>
							</li>
						))}
					</ul>
				</section>
			)}
		</>
	);
}

async function NestedPage({ uid, child }: { uid: string; child: string }) {
	const ref = await getPreviewRef();
	const [page, parent] = await Promise.all([getPageAt(`/${uid}/${child}`, ref), getPageAt(`/${uid}`, ref)]);
	if (!page) notFound();

	return (
		<>
			<Breadcrumbs
				trail={parent ? [{ href: `/${uid}`, label: parent.data.nav_label || uid }] : []}
				current={page.data.nav_label || child}
			/>
			<SliceZone slices={page.data.slices} components={components} />
		</>
	);
}

export async function generateMetadata({ params }: PageProps<"/[uid]/[child]">): Promise<Metadata> {
	const { uid, child } = await params;
	const ref = await getPreviewRef();
	const product = await getProduct(uid, child, ref);
	if (!product) {
		const page = await getPageAt(`/${uid}/${child}`, ref);
		if (!page) return {};
		return pageMetadata({
			path: `/${uid}/${child}`,
			title: page.data.meta_title || `${page.data.nav_label || child} | Ignite Talent`,
			description: page.data.meta_description,
			image: page.data.meta_image,
		});
	}
	const { meta_title, meta_description, name, summary } = product.data;
	return pageMetadata({
		path: `/${uid}/${child}`,
		title: meta_title || `${name} | Ignite Talent`,
		description: meta_description || summary,
	});
}

export async function generateStaticParams() {
	const client = createClient();
	const documents = (await Promise.all([client.getAllByType("product"), client.getAllByType("page")])).flat();
	const params = documents.flatMap(({ url }) => {
		const [, parent, child] = url?.split("/") ?? [];
		return parent && child ? [{ uid: parent, child }] : [];
	});
	// Cache Components needs at least one entry. This one is a 404.
	return params.length > 0 ? params : [{ uid: "none", child: "none" }];
}
