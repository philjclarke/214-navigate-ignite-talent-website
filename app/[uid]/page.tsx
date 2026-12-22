import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { getPreviewRef } from "@prismicio/next";
import { createClient } from "@/prismicio";
import { getPage } from "@/lib/get-page";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { components } from "@/slices";

export default async function Page({ params }: PageProps<"/[uid]">) {
	const { uid } = await params;
	// The home page lives at "/", so don't serve a duplicate at "/home".
	if (uid === "home") permanentRedirect("/");

	const page = await getPage(uid, await getPreviewRef());
	if (!page) notFound();

	return (
		<>
			<Breadcrumbs current={page.data.nav_label || page.uid} />
			<SliceZone slices={page.data.slices} components={components} />
		</>
	);
}

export async function generateMetadata({ params }: PageProps<"/[uid]">): Promise<Metadata> {
	const page = await getPage((await params).uid);
	return {
		title: page?.data.meta_title || undefined,
		description: page?.data.meta_description || undefined,
	};
}

export async function generateStaticParams() {
	const client = createClient();
	const pages = await client.getAllByType("page");

	// Cache Components needs at least one entry, so "home" stays in the list,
	// and is the fallback when the repository has no published pages yet.
	if (pages.length === 0) return [{ uid: "home" }];
	return pages.map((page) => ({ uid: page.uid }));
}
