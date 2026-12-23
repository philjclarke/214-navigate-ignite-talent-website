/**
 * The foot of a card that links: what happens next, and an arrow,
 * pointing down when it opens on the same page. The title is
 * the card's one real link and covers this row, so screen readers skip it.
 */
export function CardAction({ children, down }: { children: string; down?: boolean }) {
	return (
		<div aria-hidden className="mt-auto pt-7 print:hidden">
			<div className="-mx-6 -mb-6 flex items-center justify-between gap-4 border-t border-ink/15 px-6 py-4 text-base leading-6 font-semibold transition-colors duration-200 group-hover:bg-ink group-hover:text-white motion-reduce:transition-none md:-mx-7 md:-mb-7 md:px-7">
				{children}
				<svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="2" className={`shrink-0 ${down ? "rotate-90" : ""}`}>
					<path d="M0 7h18M12 1l6 6-6 6" />
				</svg>
			</div>
		</div>
	);
}
