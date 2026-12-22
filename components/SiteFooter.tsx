import { isFilled } from "@prismicio/client";
import { PrismicRichText } from "@prismicio/react";
import { NavItem } from "@/components/NavItem";
import { SiteName } from "@/components/SiteName";
import { container } from "@/components/styles";
import type { SiteNav } from "@/lib/site-nav";

/** The footer: the name, policies and contact, then the company's approved details. */
export function SiteFooter({ nav }: { nav: SiteNav }) {
	return (
		<footer className="bg-ink text-white">
			<div className={`${container} flex flex-col gap-10 py-14 md:flex-row md:items-start md:justify-between md:py-16`}>
				<SiteName onInk />
				{nav.footer.length > 0 && (
					<nav aria-label="Policies and contact">
						<ul className="flex flex-wrap gap-x-8 gap-y-3 text-base">
							{nav.footer.map((link) => (
								<li key={link.href}>
									<NavItem
										link={link}
										className="inline-block py-1 decoration-2 underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
									/>
								</li>
							))}
						</ul>
					</nav>
				)}
			</div>
			{isFilled.richText(nav.company) && (
				<div className="border-t border-white/20">
					<div className={`${container} space-y-2 py-8 type-caption [&_a]:underline [&_a]:underline-offset-4`}>
						<PrismicRichText field={nav.company} />
					</div>
				</div>
			)}
		</footer>
	);
}
