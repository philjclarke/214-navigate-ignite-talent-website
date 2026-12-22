import Link from "next/link";
import { gradientLine, section, textLink } from "@/components/styles";
import { getLiveMarkets } from "@/lib/get-site-nav";

export default async function NotFound() {
	const links = [{ href: "/", label: "Home" }, ...(await getLiveMarkets())];

	return (
		<div className={section}>
			<h1 className="type-title">We can’t find that page</h1>
			<span aria-hidden className={`mt-7 ${gradientLine}`} />
			<p className="mt-7 max-w-[48ch] type-lead">It may have moved, or the address may be mistyped. Start from here instead.</p>
			<ul className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
				{links.map((link) => (
					<li key={link.href}>
						<Link href={link.href} className={textLink}>
							{link.label}
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
