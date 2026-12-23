import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isFilled } from "@prismicio/client";
import { getPreviewRef } from "@prismicio/next";
import { PrismicRichText, SliceZone } from "@prismicio/react";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { EnquiryForm } from "@/components/EnquiryForm";
import { PageOpening } from "@/components/PageOpening";
import { ShareActions } from "@/components/ShareActions";
import { StudentExample } from "@/components/StudentExample";
import { StudentScreen, type StudentScreenContent } from "@/components/StudentScreen";
import { buttonPrimary, buttonSecondary, section, textLink } from "@/components/styles";
import { getOffers, getProduct } from "@/lib/get-catalogue";
import { getPageAt } from "@/lib/get-page";
import { isTestMode } from "@/lib/mailer";
import { pageMetadata } from "@/lib/page-metadata";
import { getLivePaths } from "@/lib/get-site-nav";
import { STORIES_PATH } from "@/lib/site-nav";
import { components } from "@/slices";
import { createClient } from "@/prismicio";

/**
 * MOCK-UP, for one product, to agree the new panel. The first two activities
 * are the brief's; the other two, the times and the labels are proposals.
 * Once agreed, this content moves to Prismic for all nine products.
 */
const MOCK_SCREENS: Record<string, StudentScreenContent | undefined> = {
	"open-day-recruitment": {
		title: "Saturday nursing open day",
		prompt: "What would you like to do?",
		items: [
			{ time: "10:00", text: "Nursing course talk" },
			{ time: "11:00", text: "Simulation lab visit" },
			{ time: "12:30", text: "Conversation with a current student" },
			{ time: "13:30", text: "Campus tour" },
		],
		planTitle: "Your Saturday",
		emptyPlan: "Tick an activity to start your plan.",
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
	const screen = MOCK_SCREENS[child];
	const marketName = isFilled.contentRelationship(market) ? market.data?.name : null;

	return (
		<>
			<Breadcrumbs trail={[{ href: `/${uid}`, label: marketName ?? uid }]} current={name ?? child} />
			<PageOpening name={name} headline={headline} aside={
					screen ? (
						<section aria-labelledby="student-example">
							<p className="type-caption font-semibold">Illustrative example</p>
							<h2 id="student-example" className="mt-1 type-subheading">
								What a student sees
							</h2>
							<div className="mt-2 max-w-[48ch] text-base leading-6">
								<PrismicRichText field={product.data.example} />
							</div>
							<div className="mt-6">
								<StudentScreen {...screen} />
							</div>
							{hasStories && (
								<Link href={`${STORIES_PATH}?product=${child}`} className={`${buttonSecondary} mt-6 w-full max-w-80 print:hidden`}>
									Try the student version
								</Link>
							)}
						</section>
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
