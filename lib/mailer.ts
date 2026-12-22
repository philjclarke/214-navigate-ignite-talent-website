import "server-only";
import { createHash } from "node:crypto";

/*
 * Emails each form's answers to the team, through Resend. Nothing goes to the
 * person who filled it in. A form stays in test mode, sending nothing, until
 * all of these are set. The repository is public, so never commit them:
 *
 *   FORMS_ADAPTER    "resend" turns sending on
 *   RESEND_API_KEY   Ignite Talent's own key
 *   FORMS_TO         who gets every form, separated by commas
 *   ENQUIRY_TO, SUBSCRIBE_TO, PARTNER_TO   optional, instead of FORMS_TO for one form
 *   FORMS_FROM       optional sender, such as Ignite Talent <website@example.com>.
 *                    Without it, Resend's test sender delivers only to the
 *                    Resend account's own address.
 *
 * Pages are built with their test-mode note, so redeploy after a change.
 */

export type FormName = "enquiry" | "subscribe" | "partner";

type Email = {
	/** The form's id. With the content, it stops a retry being delivered twice. */
	id: string;
	subject: string;
	/** Labelled answers. Empty ones are left out. */
	lines: [label: string, answer: string | null | undefined][];
	/** Replies go here. */
	replyTo: string;
};

const TEST_SENDER = "Ignite Talent website <onboarding@resend.dev>";
const RECIPIENTS: Record<FormName, string> = { enquiry: "ENQUIRY_TO", subscribe: "SUBSCRIBE_TO", partner: "PARTNER_TO" };

function getSettings(form: FormName) {
	if (process.env.FORMS_ADAPTER !== "resend") return null;
	const key = process.env.RESEND_API_KEY;
	const to = (process.env[RECIPIENTS[form]] || process.env.FORMS_TO || "")
		.split(",")
		.map((address) => address.trim())
		.filter(Boolean);
	if (key && to.length > 0) return { key, to };
	console.warn(`[${form}] FORMS_ADAPTER is "resend", but RESEND_API_KEY or an address is missing. Staying in test mode.`);
	return null;
}

/** True while a form sends nothing. The form says so. */
export function isTestMode(form: FormName) {
	return getSettings(form) === null;
}

/** Sends one form's answers to its team, or null in test mode. */
export function getMailer(form: FormName) {
	const settings = getSettings(form);
	if (!settings) return null;

	return async ({ id, subject, lines, replyTo }: Email) => {
		const text = lines
			.flatMap(([label, answer]) => (answer ? [answer.includes("\n") ? `${label}:\n${answer}` : `${label}: ${answer}`] : []))
			.join("\n");
		const version = createHash("sha256").update(text).digest("hex").slice(0, 16);
		// One email each, so an address Resend refuses doesn't stop the others.
		const results = await Promise.allSettled(
			settings.to.map(async (address, index) => {
				const response = await fetch(new URL("/emails", process.env.RESEND_BASE_URL || "https://api.resend.com"), {
					method: "POST",
					headers: {
						Authorization: `Bearer ${settings.key}`,
						"Content-Type": "application/json",
						"Idempotency-Key": `${form}-${encodeURIComponent(id)}-${version}-${index}`,
					},
					body: JSON.stringify({
						from: process.env.FORMS_FROM || TEST_SENDER,
						to: [address],
						reply_to: replyTo,
						subject: subject.replace(/\s+/g, " ").slice(0, 200),
						text,
					}),
					signal: AbortSignal.timeout(8000),
				});
				if (!response.ok) throw new Error(`status ${response.status}`);
			}),
		);
		const sent = results.filter((result) => result.status === "fulfilled").length;
		// Counts and reasons only: never an address or an answer.
		const problems = results.flatMap((result) => (result.status === "rejected" ? [String(result.reason?.message ?? "failed")] : []));
		console.info(`[${form}:resend]`, { id, sent, of: results.length, problems });
		if (sent === 0) throw new Error("Resend accepted none of the emails");
	};
}
