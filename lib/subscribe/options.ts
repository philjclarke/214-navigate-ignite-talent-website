/* Shared by the sign-up form (a Client Component) and its server action. */

export const TOPICS = [
	{ value: "youth-index", label: "Youth Index" },
	{ value: "neet-analysis", label: "NEET analysis" },
	{ value: "milburn-policy", label: "Milburn and policy" },
	{ value: "careers-research", label: "Careers research" },
	{ value: "annual-impact", label: "Annual impact" },
] as const;

/** What someone agrees to by subscribing, versioned for the consent record. Draft: needs approval before launch. */
export const SUBSCRIBE_WORDING = {
	version: "draft-2026-12-22",
	text: "We’ll email you when we publish something on the topics you choose. You can unsubscribe at any time.",
};

export type SubscribeState =
	| { status: "idle" }
	| { status: "invalid"; errors: Partial<Record<string, string>> }
	| { status: "failed" }
	| { status: "sent"; test: boolean; email: string; topics: string[] };
