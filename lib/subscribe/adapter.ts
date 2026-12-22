import "server-only";

/*
 * Where sign-ups go. The mailing service isn't agreed yet, so the only
 * adapter is the sandbox: it accepts a sign-up, sends nothing, and never logs
 * the address. Kept apart from enquiries, because the permission is separate.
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
	return sandbox;
}
