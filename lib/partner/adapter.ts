import "server-only";
import type { PartnerField } from "@/lib/partner/options";

/*
 * Where partner applications go. The reviewer isn't agreed yet, so the only
 * adapter is the sandbox: it accepts an application, sends nothing, and never
 * logs an answer. Nothing here accepts a partner. A person decides, and counts
 * accepted organisations towards the limit.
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
	return sandbox;
}
