import { cacheLife } from "next/cache";
import { notFound, permanentRedirect } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { cacheTagPrismicPages, getPreviewRef } from "@prismicio/next";
import { createClient } from "@/prismicio";
import { components } from "@/slices";

export default async function Page({ params }: PageProps<"/[uid]">) {
	const { uid } = await params;
	// The home page lives at "/", so don't serve a duplicate at "/home".
	if (uid === "home") permanentRedirect("/");

	const page = await getPage(uid, await getPreviewRef());

	return <SliceZone slices={page.data.slices} components={components} />;
}

export async function generateStaticParams() {
	const client = createClient();
	const pages = await client.getAllByType("page");

	// Cache Components needs at least one entry, so "home" stays in the list,
	// and is the fallback when the repository has no published pages yet.
	if (pages.length === 0) return [{ uid: "home" }];
	return pages.map((page) => ({ uid: page.uid }));
}

async function getPage(uid: string, ref?: string) {
	"use cache";
	cacheLife("max");
	const client = createClient();
	const page = await client.getByUID("page", uid, { ref }).catch(() => notFound());
	cacheTagPrismicPages([page]);
	return page;
}