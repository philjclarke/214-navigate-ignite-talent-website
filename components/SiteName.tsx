import Link from "next/link";

/** The site's name, set as text until the approved logo is supplied. */
export function SiteName({ className = "" }: { className?: string }) {
	return (
		<Link href="/" className={`inline-block shrink-0 whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current ${className}`}>
			<span className="block text-2xl leading-none font-extrabold tracking-[-0.03em]">Ignite Talent</span>
			<span className="mt-1 block text-xs leading-4">Powered by Navigate</span>
		</Link>
	);
}
