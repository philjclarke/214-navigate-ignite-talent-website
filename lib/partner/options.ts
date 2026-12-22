/* Shared by the partner application form (a Client Component) and its server action. */

/** Every answer the form asks for, in order, with what to say when it's missing. */
export const PARTNER_FIELDS = {
	organisation: { max: 160, missing: "Enter your organisation." },
	sector: { max: 120, missing: "Enter your sector." },
	name: { max: 120, missing: "Enter your name." },
	email: { max: 254, missing: "Enter a work email so we can reply." },
	benefit: { max: 2000, missing: "Tell us how students would benefit." },
	contribution: { max: 2000, missing: "Tell us what you would contribute." },
} as const;

export type PartnerField = keyof typeof PARTNER_FIELDS;

export type PartnerState =
	| { status: "idle" }
	| { status: "invalid"; errors: Partial<Record<string, string>> }
	| { status: "failed" }
	| { status: "sent"; test: boolean; organisation: string; email: string };
