import Link from "next/link";
import type { NavLink } from "@/lib/site-nav";

/**
 * A link in the header or footer. When its page isn't published it is plain
 * text saying so, which only editors' previews ever show.
 */
export function NavItem({ link, className = "", current, onNavigate }: { link: NavLink; className?: string; current?: boolean; onNavigate?: () => void }) {
	if (link.pending) {
		return (
			<span className={className}>
				{/* One element, so the space survives in the flex-laid buttons. */}
				<span>
					{link.label} <span className="font-normal opacity-75">(page not published)</span>
				</span>
			</span>
		);
	}
	return (
		<Link href={link.href} aria-current={current ? "page" : undefined} onClick={onNavigate} className={className}>
			{link.label}
		</Link>
	);
}
