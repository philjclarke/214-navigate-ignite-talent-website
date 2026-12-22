import Image from "next/image";
import Link from "next/link";

/** The logo, linking home. Use `onInk` for the white version on dark panels. */
export function SiteName({ onInk = false }: { onInk?: boolean }) {
	return (
		<Link
			href="/"
			className="block shrink-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current"
		>
			<Image
				src={onInk ? "/logo-white.svg" : "/logo.svg"}
				alt="Ignite Talent, powered by Navigate"
				width={114}
				height={80}
				unoptimized
				loading="eager"
				className="h-16 w-auto lg:h-20"
			/>
		</Link>
	);
}
