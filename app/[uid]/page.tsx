import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { getPreviewRef } from "@prismicio/next";
import { createClient } from "@/prismicio";
import { getMarket, getOffers, getPackage, getPackages } from "@/lib/get-catalogue";
import { getPageAt } from "@/lib/get-page";
import { pageMetadata } from "@/lib/page-metadata";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MarketPage } from "@/components/MarketPage";
import { PackagePage } from "@/components/PackagePage";
import { components } from "@/slices";

export default async function Page({ params }: PageProps<"/[uid]">) {
	const { uid } = await params;
	// The home page lives at "/", so don't serve a duplicate at "/home".
	if (uid === "home") permanentRedirect("/");

	const ref = await getPreviewRef();
	const [page, market, item] = await Promise.all([getPageAt(`/${uid}`, ref), getMarket(uid, ref), getPackage(uid, ref)]);
	if (market) {
		const [packages, offers] = await Promise.all([getPackages(ref), getOffers(ref)]);
		return <MarketPage market={market} packages={packages} offers={offers} />;
	}
	if (item) return <PackagePage item={item} offers={await getOffers(ref)} />;
	if (!page) notFound();

	return (
		<>
			<Breadcrumbs current={page.data.nav_label || page.uid} />
			<SliceZone slices={page.data.slices} components={components} />
		</>
	);
}

export async function generateMetadata({ params }: PageProps<"/[uid]">): Promise<Metadata> {
	const { uid } = await params;
	const ref = await getPreviewRef();
	const [page, market, item] = await Promise.all([getPageAt(`/${uid}`, ref), getMarket(uid, ref), getPackage(uid, ref)]);
	const offer = market ?? item;
	const data = offer?.data ?? page?.data;
	return pageMetadata({
		path: `/${uid}`,
		title: data?.meta_title || `${offer?.data.name ?? page?.data.nav_label ?? uid} | Ignite Talent`,
		description: data?.meta_description || item?.data.summary || offer?.data.headline,
		image: page?.data.meta_image,
	});
}

export async function generateStaticParams() {
	const client = createClient();
	const pages = (await Promise.all([client.getAllByType("page"), client.getAllByType("market"), client.getAllByType("package")])).flat();

	// Cache Components needs at least one entry, so "home" stays in the list,
	// and is the fallback when the repository has no published pages yet.
	if (pages.length === 0) return [{ uid: "home" }];
	return pages.flatMap(({ uid, url }) => (url === "/" || url === `/${uid}` ? [{ uid }] : []));
}
