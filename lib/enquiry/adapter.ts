import "server-only";

import { getMailer } from "@/lib/mailer";
import { HELP, MARKET_OPTIONS } from "@/lib/enquiry/options";

/*
 * Where enquiries go: an email to the team (lib/mailer.ts), or the sandbox
 * until that's set up. The sandbox sends nothing and logs routing details, but
 * never names, emails or free text. A CRM would be another adapter here; the
 * form and its checks wouldn't change.
 */

export type Enquiry = {
	id: string;
	market: string;
	/** The product's fixed id, or null for "Help me choose". */
	product: string | null;
	productName: string | null;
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
	const mail = getMailer("enquiry");
	if (!mail) return sandbox;
	return {
		test: false,
		send: (enquiry) => {
			const market = [...MARKET_OPTIONS, HELP].find(({ value }) => value === enquiry.market)?.label ?? enquiry.market;
			const { name, email, organisation } = enquiry.contact;
			return mail({
				id: enquiry.id,
				subject: `Website enquiry: ${enquiry.productName ?? market}, from ${organisation}`,
				replyTo: email,
				lines: [
					["Market", market],
					["Product", enquiry.productName ?? HELP.label],
					["Name", name],
					["Work email", email],
					["Organisation", organisation],
					["Needed by", enquiry.timing],
					["Answer", enquiry.answer],
					["Campaign plan", enquiry.plan],
					["Marketing emails", enquiry.marketing.agreed ? `Yes (wording ${enquiry.marketing.wordingVersion})` : "No"],
					["Sent from", enquiry.page],
					["Came from", enquiry.referrer],
					["Received", enquiry.receivedAt],
				],
			});
		},
	};
}
