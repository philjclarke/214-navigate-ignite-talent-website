import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isFilled } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import { PrismicRichText, SliceZone } from "@prismicio/react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CampaignExample, type CampaignExampleContent } from "@/components/CampaignExample";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageOpening } from "@/components/PageOpening";
import { ShareActions } from "@/components/ShareActions";
import { StudentExample } from "@/components/StudentExample";
import { buttonPrimary, section, textLink } from "@/components/styles";
import { getOffers, getProduct } from "@/lib/get-catalogue";
import { getPageAt } from "@/lib/get-page";
import { isTestMode } from "@/lib/mailer";
import { pageMetadata } from "@/lib/page-metadata";
import { getLivePaths } from "@/lib/get-site-nav";
import { STORIES_PATH } from "@/lib/site-nav";
import { components } from "@/slices";
import { createClient } from "@/prismicio";

/**
 * MOCK-UP, for one product, to agree the new panel. The steps follow the
 * product's scope and measurement; the wording is a proposal. Once agreed,
 * this content moves to Prismic for all nine products.
 */
const MOCK_EXAMPLES: Record<string, CampaignExampleContent | undefined> = {
	"open-day-recruitment": {
		title: "A Saturday nursing open day",
		steps: [
			{ title: "Students get your invitation", text: "It shows what they could do there, such as visit the simulation lab or talk to a current student." },
			{ title: "They plan their visit", text: "They choose the sessions they want and work out how to get there." },
			{ title: "They book a place", text: "They book on your own page. If they’ve agreed to reminders, they get one before the day." },
		],
		result: "How many students clicked to book. Share your own figures and the report also shows how many registered and came.",
	},
};

/** A product, at /market/product, or a page inside another, such as /how-it-works/campaigns. */
export default async function ChildPage({ params }: PageProps<"/[uid]/[child]">) {
	const { uid, child } = await params;
	const ref = await getPreviewRef();
	const [product, offers] = await Promise.all([getProduct(uid, child, ref), getOffers(ref)]);
	if (!product) return <NestedPage uid={uid} child={child} />;
	const hasStories = (await getLivePaths(ref)).includes(STORIES_PATH);

	const { market, name, headline, summary, action, scope, measurement } = product.data;
	const campaign = MOCK_EXAMPLES[child];
	const marketName = isFilled.contentRelationship(market) ? market.data?.name : null;

	return (
		<>
			<Breadcrumbs trail={[{ href: `/${uid}`, label: marketName ?? uid }]} current={name ?? child} />
			<PageOpening name={name} headline={headline} aside={
					<>
						{campaign ? <CampaignExample {...campaign} /> : <StudentExample product={product} />}
						{hasStories && !campaign && (
							<Link href={`${STORIES_PATH}?product=${child}`} className={`${textLink} mt-5 inline-block print:hidden`}>
								Experience it as a student
							</Link>
						)}
					</>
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

			<div className="bg-mist print:hidden">
				<section className={`${section} grid gap-10 lg:grid-cols-12 lg:gap-6`}>
					<h2 className="type-heading lg:col-span-5">{action}</h2>
					<div className="lg:col-span-6 lg:col-start-7">
						<EnquiryForm key={child} offers={offers} test={isTestMode("enquiry")} product={child} />
					</div>
				</section>
			</div>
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
