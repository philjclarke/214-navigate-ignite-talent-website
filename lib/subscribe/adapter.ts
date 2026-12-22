import "server-only";

import { getMailer } from "@/lib/mailer";
import { SUBSCRIBE_WORDING, TOPICS } from "@/lib/subscribe/options";

/*
 * Where sign-ups go: an email to the team (lib/mailer.ts), who keep the list,
 * or the sandbox until that's set up. The sandbox sends nothing and never logs
 * the address. Kept apart from enquiries, because the permission is separate.
 * Nothing here handles unsubscribing. That must be in place before anyone is
 * emailed.
 */

export type Subscription = {
	id: string;
	email: string;
	topics: string[];
	wordingVersion: string;
	page?: string;
	receivedAt: string;
};

export type SubscribeAdapter = {
	/** True while nothing is really sent. The form says so. */
	test: boolean;
	send(subscription: Subscription): Promise<void>;
};

/** Sending from this address fails on purpose, to test what the visitor sees. */
const FAILING_ADDRESS = "fail@example.com";

const sandbox: SubscribeAdapter = {
	test: true,
	async send({ id, email, topics }) {
		if (email === FAILING_ADDRESS) throw new Error("Sandbox failure, as asked");
		console.info("[subscribe:sandbox] accepted, not sent", { id, topics });
	},
};

export function getSubscribeAdapter(): SubscribeAdapter {
	const mail = getMailer("subscribe");
	if (!mail) return sandbox;
	return {
		test: false,
		send: ({ id, email, topics, wordingVersion, page, receivedAt }) =>
			mail({
				id,
				subject: "Observatory sign-up",
				replyTo: email,
				lines: [
					["Email", email],
					["Topics", TOPICS.flatMap(({ value, label }) => (topics.includes(value) ? [label] : [])).join(", ")],
					["Agreed to", `${SUBSCRIBE_WORDING.text} (wording ${wordingVersion})`],
					["Sent from", page],
					["Received", receivedAt],
				],
			}),
	};
}
