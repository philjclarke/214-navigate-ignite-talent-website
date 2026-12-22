/** A date from Prismic (YYYY-MM-DD), written out: 17 November 2026. */
export function ShortDate({ date, className }: { date: string; className?: string }) {
	const text = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(date));
	return (
		<time dateTime={date} className={className}>
			{text}
		</time>
	);
}
