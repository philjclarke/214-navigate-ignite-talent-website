import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { container, gradientLine } from "@/components/styles";
import { exampleNav } from "@/lib/example-nav";

/*
 * The header and footer with every Phase 1 link, before the pages exist. The
 * site's own header, above it, shows only links to published pages.
 */

export const metadata: Metadata = {
	title: "Header and footer | Ignite Talent",
	robots: { index: false, follow: false },
};

export default function FramePage() {
	return (
		<>
			<Breadcrumbs trail={[{ href: "/brand", label: "Design basics" }]} current="Header and footer" />
			<div className={`${container} py-14`}>
				<h1 className="type-title">Header and footer</h1>
				<span aria-hidden className={`mt-7 ${gradientLine}`} />
				<p className="mt-7 max-w-[48ch] type-lead">
					The full menus, as they’ll look once every page is published. Links here stay on this page.
				</p>
			</div>
			<div id="example">
				<SiteHeader nav={exampleNav} />
				<div className="h-[36rem] bg-mist" />
				<SiteFooter nav={exampleNav} />
			</div>
		</>
	);
}
