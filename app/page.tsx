import { notFound } from "next/navigation";
import { SliceZone } from "@prismicio/react";
import { getPreviewRef } from "@prismicio/next";
import { getPage } from "@/lib/get-page";
import { components } from "@/slices";

export default async function Home() {
	const page = await getPage("home", await getPreviewRef());
	if (!page) notFound();

	return <SliceZone slices={page.data.slices} components={components} />;
}
