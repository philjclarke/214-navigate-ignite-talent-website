import "server-only";

/*
 * Where enquiries go. The destination isn't agreed yet, so the only adapter
 * is the sandbox: it accepts an enquiry, sends nothing, and logs routing
 * details but never names, emails or free text. Add the real one here and
 * choose it in getAdapter; the form and its checks don't change.
 */

export type Enquiry = {
	id: string;
	market: string;
	/** The product's fixed id, or null for "Help me choose". */
	product: string | null;
	queue: string;
	contact: { name: string; email: string; organisation: string };
	answer?: string;
	/** The campaign components chosen on /how-it-works/campaigns. */
	plan?: string;
	timing?: string;
	marketing: { agreed: boolean; wordingVersion: string };
	/** The page the form was on, and the page or site before it. */
	page?: string;
	referrer?: string;
	/** utm_ tags from the address, and `interest`, such as a tailored price. */
	tags: Record<string, string>;
	receivedAt: string;
};

export type EnquiryAdapter = {
	/** True while nothing is really sent. The form says so. */
	test: boolean;
	send(enquiry: Enquiry): Promise<void>;
};

/** Sending from this address fails on purpose, to test what the buyer sees. */
const FAILING_ADDRESS = "fail@example.com";

const sandbox: EnquiryAdapter = {
	test: true,
	async send(enquiry) {
		if (enquiry.contact.email === FAILING_ADDRESS) throw new Error("Sandbox failure, as asked");
		console.info("[enquiry:sandbox] accepted, not sent", {
			id: enquiry.id,
			market: enquiry.market,
			product: enquiry.product,
			queue: enquiry.queue,
			page: enquiry.page?.split("?")[0],
			tags: Object.keys(enquiry.tags),
		});
	},
};

export function getAdapter(): EnquiryAdapter {
	return sandbox;
}

/** Up to three attempts, waiting longer between each. Throws after the last. */
export async function sendWithRetry(adapter: EnquiryAdapter, enquiry: Enquiry) {
	for (let attempt = 1; ; attempt++) {
		try {
			return await adapter.send(enquiry);
		} catch (error) {
			if (attempt >= 3) {
				console.error("[enquiry] could not be sent", { id: enquiry.id });
				throw error;
			}
			await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** attempt));
		}
	}
}
