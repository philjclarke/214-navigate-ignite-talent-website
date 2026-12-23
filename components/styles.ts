/**
 * Shared styles for actions, cards and sections. Corners are square, after
 * the sharp dart in the logo. See them in use at /brand.
 */

const button =
	"inline-flex min-h-13 items-center justify-center border-2 px-6 py-3 text-center font-semibold transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-3 focus-visible:outline-offset-3";

/** The main action. One per section. */
export const buttonPrimary = `${button} border-ink bg-ink text-white hover:border-ink-soft hover:bg-ink-soft focus-visible:outline-ink`;

/** The alternative beside a main action. */
export const buttonSecondary = `${button} border-ink text-ink hover:bg-ink/10 focus-visible:outline-ink`;

/** The main action on an ink panel. */
export const buttonOnInk = `${button} border-white bg-white text-ink hover:border-mist hover:bg-mist focus-visible:outline-white`;

export const textLink =
	"font-semibold underline decoration-2 underline-offset-4 hover:decoration-4 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-current";

/**
 * The one card, only for things that link or can be chosen. It ends with a
 * CardAction saying what happens next. A white panel under a solid ink rule. The gradient runs along
 * the rule while the card is hovered, focused or marked data-selected, which
 * is the brief's "active selection". A card that links is one link, made by
 * stretching the title's link over it (cardLink), so its title names it.
 */
export const card =
	"group relative flex h-full flex-col border border-t-0 border-ink/15 bg-white px-6 pt-8 pb-6 md:px-7 md:pt-9 md:pb-7 " +
	"before:absolute before:-inset-x-px before:top-0 before:h-1 before:bg-ink " +
	"after:pointer-events-none after:absolute after:-inset-x-px after:top-0 after:h-1 after:origin-left after:scale-x-0 after:bg-brand-gradient after:transition-transform after:duration-200 motion-reduce:after:transition-none " +
	"data-selected:after:scale-x-100 has-[a:hover]:after:scale-x-100 has-[a:focus-visible]:after:scale-x-100";

export const cardLink =
	"decoration-2 underline-offset-4 group-hover:underline before:absolute before:inset-0 focus-visible:outline-none focus-visible:before:outline-3 focus-visible:before:outline-offset-3 focus-visible:before:outline-ink";

/** A block of information that isn't a link. Plain on purpose, so it can't be mistaken for a card. */
export const infoBlock = "border-t border-ink/30 pt-5";

/** The gradient line: once on a page, under its main heading. */
export const gradientLine = "block h-1 w-24 bg-brand-gradient";

/** The 1280px container and its side margins. */
export const container = "mx-auto max-w-7xl px-5 md:px-6";

/** The space under a page's opening, the same as under any section. */
export const openingSpace = "pt-10 pb-16 md:pt-14 md:pb-28";

/** A page section: the container with the standard space above and below. */
export const section = `${container} py-16 md:py-28`;

/** Between two sections on the same background, so each reads as its own. */
export const divider = "border-t border-ink/15";
