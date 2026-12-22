import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { getPreviewRef } from "@prismicio/next";
import { createClient } from "@/prismicio";
import { getMarket } from "@/lib/get-catalogue";
import { getPage } from "@/lib/get-page";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MarketPage } from "@/components/MarketPage";
import { components } from "@/slices";

export default async function Page({ params }: PageProps<"/[uid]">) {
	const { uid } = await params;
	// The home page lives at "/", so don't serve a duplicate at "/home".
	if (uid === "home") permanentRedirect("/");

	const ref = await getPreviewRef();
	const [page, market] = await Promise.all([getPage(uid, ref), getMarket(uid, ref)]);
	if (market) return <MarketPage market={market} />;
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
	const [page, market] = await Promise.all([getPage(uid, ref), getMarket(uid, ref)]);
	const data = market?.data ?? page?.data;
	return {
		title: data?.meta_title || (market ? `${market.data.name} | Ignite Talent` : undefined),
		description: data?.meta_description || market?.data.headline || undefined,
		alternates: { canonical: `/${uid}` },
	};
}

export async function generateStaticParams() {
	const client = createClient();
	const pages = (await Promise.all([client.getAllByType("page"), client.getAllByType("market")])).flat();

	// Cache Components needs at least one entry, so "home" stays in the list,
	// and is the fallback when the repository has no published pages yet.
	if (pages.length === 0) return [{ uid: "home" }];
	return pages.map((page) => ({ uid: page.uid }));
}
