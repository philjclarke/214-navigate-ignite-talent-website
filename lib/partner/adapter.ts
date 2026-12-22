import "server-only";
import { getMailer } from "@/lib/mailer";
import type { PartnerField } from "@/lib/partner/options";

/*
 * Where partner applications go: an email to the team (lib/mailer.ts), or the
 * sandbox until that's set up. The sandbox sends nothing and never logs an
 * answer. Nothing here accepts a partner. A person decides, and counts accepted
 * organisations towards the limit.
 */

export type PartnerApplication = {
	id: string;
	answers: Record<PartnerField, string>;
	receivedAt: string;
};

export type PartnerAdapter = {
	/** True while nothing is really sent. The form says so. */
	test: boolean;
	send(application: PartnerApplication): Promise<void>;
};

/** Sending from this address fails on purpose, to test what the applicant sees. */
const FAILING_ADDRESS = "fail@example.com";

const sandbox: PartnerAdapter = {
	test: true,
	async send({ id, answers }) {
		if (answers.email === FAILING_ADDRESS) throw new Error("Sandbox failure, as asked");
		console.info("[partner:sandbox] accepted, not sent", { id });
	},
};

export function getPartnerAdapter(): PartnerAdapter {
	const mail = getMailer("partner");
	if (!mail) return sandbox;
	return {
		test: false,
		send: ({ id, answers, receivedAt }) =>
			mail({
				id,
				subject: `Partner application from ${answers.organisation}`,
				replyTo: answers.email,
				lines: [
					["Organisation", answers.organisation],
					["Sector", answers.sector],
					["Name", answers.name],
					["Work email", answers.email],
					["How students would benefit", answers.benefit],
					["What they would contribute", answers.contribution],
					["Received", receivedAt],
				],
			}),
	};
}
