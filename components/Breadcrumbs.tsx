import Link from "next/link";
import { container } from "@/components/styles";
import { siteUrl } from "@/lib/site-url";

export type Crumb = { href: string; label: string };

/**
 * Where a page sits in the site, on every page except the home page and
 * forms: Home, each level up, then the current page as plain text. The trail
 * is also given to search engines as a schema.org BreadcrumbList.
 */
export function Breadcrumbs({ trail = [], current }: { trail?: Crumb[]; current: string }) {
	const links: Crumb[] = [{ href: "/", label: "Home" }, ...trail];
	const structured = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [...links, { href: null, label: current }].map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.label,
			...(crumb.href ? { item: new URL(crumb.href, siteUrl).href } : {}),
		})),
	};

	return (
		<nav aria-label="Breadcrumb" className={`${container} pt-6 print:hidden`}>
			<ol className="flex flex-wrap items-center gap-x-2.5 gap-y-1 type-caption">
				{links.map((crumb) => (
					<li key={crumb.href} className="flex items-center gap-2.5">
						<Link
							href={crumb.href}
							className="underline decoration-ink/30 underline-offset-4 hover:decoration-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink"
						>
							{crumb.label}
						</Link>
						<svg aria-hidden width="6" height="10" viewBox="0 0 6 10" fill="none" stroke="currentColor" strokeWidth="1.5">
							<path d="M1 1l4 4-4 4" />
						</svg>
					</li>
				))}
				<li aria-current="page" className="font-semibold">
					{current}
				</li>
			</ol>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
		</nav>
	);
}
