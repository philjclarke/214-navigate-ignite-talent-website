/*
 * Shared by the enquiry form (a Client Component) and the server action.
 * Enquiries are routed by market. The queue names are placeholders until an
 * owner is agreed for each; "unassigned" is the fallback.
 */

export const MARKET_OPTIONS = [
	{ value: "universities", label: "Universities", queue: "universities" },
	{ value: "employers", label: "Employers", queue: "employers" },
	{ value: "apprenticeship-providers", label: "Apprenticeship Providers", queue: "apprenticeship-providers" },
	{ value: "corporate-social-value", label: "Corporate Social Value", queue: "corporate-social-value" },
] as const;

/** The choice for a buyer who isn't sure, for both market and product. */
export const HELP = { value: "help-me-choose", label: "Help me choose", queue: "unassigned" } as const;

/** A product or package someone can enquire about. A package has no market: anyone can buy it. */
export type Offer = { id: string; market: string | null; name: string; question: string | null };

/** What someone agrees to by ticking the marketing box, versioned for the consent record. Draft: needs approval before launch. */
export const MARKETING_WORDING = {
	version: "draft-2026-12-22",
	text: "Send me occasional updates about Ignite Talent by email. I can unsubscribe at any time.",
};

export type EnquiryState =
	| { status: "idle" }
	| { status: "invalid"; errors: Partial<Record<string, string>>; values: Record<string, string> }
	| { status: "failed"; values: Record<string, string> }
	| { status: "sent"; test: boolean; product: string | null; email: string };
