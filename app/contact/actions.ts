"use server";

import { getPreviewRef } from "@prismicio/next";
import { getAdapter } from "@/lib/enquiry/adapter";
import { HELP, MARKET_OPTIONS, MARKETING_WORDING, type EnquiryState } from "@/lib/enquiry/options";
import { EMAIL, sendOnce, withRetry } from "@/lib/form-guard";
import { getOffers } from "@/lib/get-catalogue";

/*
 * Receives the enquiry form. Checks everything on the server and ignores bots
 * that fill the hidden field. lib/form-guard.ts limits how often one address
 * can send, and makes a double click or a retry one enquiry.
 */

export async function submitEnquiry(_previous: EnquiryState, form: FormData): Promise<EnquiryState> {
	const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
	const adapter = getAdapter();

	const values = {
		name: text("name", 120),
		email: text("email", 254),
		organisation: text("organisation", 160),
		market: text("market", 40),
		product: text("product", 80),
		answer: text("answer", 2000),
		timing: text("timing", 200),
		marketing: text("marketing", 3),
	};

	const offer = values.product === HELP.value ? null : (await getOffers(await getPreviewRef())).find((o) => o.id === values.product);
	const market = [...MARKET_OPTIONS, HELP].find((m) => m.value === values.market);

	const errors: Record<string, string> = {};
	if (!market) errors.market = "Choose a market, or “Help me choose”.";
	if (offer === undefined) errors.product = "Choose a product, or “Help me choose”.";
	else if (offer?.market && market && offer.market !== market.value) errors.product = "Choose a product for this market, or “Help me choose”.";
	if (!values.name) errors.name = "Enter your name.";
	if (!EMAIL.test(values.email)) errors.email = "Enter a work email so we can reply.";
	if (!values.organisation) errors.organisation = "Enter your organisation.";
	if (!market || offer === undefined || Object.keys(errors).length) return { status: "invalid", errors, values };

	const sent: EnquiryState = { status: "sent", test: adapter.test, product: offer?.name ?? null, email: values.email };
	// A field people can't see: anything in it came from a bot. Pretend it worked.
	if (text("website", 10)) return sent;

	const id = text("enquiry_id", 64) || crypto.randomUUID();
	return sendOnce<EnquiryState>(
		"enquiry",
		id,
		async () => {
			const enquiry = {
				id,
				market: market.value,
				product: offer?.id ?? null,
				productName: offer?.name ?? null,
				queue: market.queue,
				contact: { name: values.name, email: values.email, organisation: values.organisation },
				answer: values.answer || undefined,
				plan: text("plan", 1000) || undefined,
				timing: values.timing || undefined,
				marketing: { agreed: values.marketing === "yes", wordingVersion: MARKETING_WORDING.version },
				page: text("page", 300) || undefined,
				referrer: text("referrer", 300) || undefined,
				tags: Object.fromEntries(
					[...new URLSearchParams(text("page", 300).split("?")[1])].filter(([name]) => name.startsWith("utm_") || name === "interest"),
				),
				receivedAt: new Date().toISOString(),
			};
			await withRetry(() => adapter.send(enquiry), "enquiry", id);
			return sent;
		},
		{ status: "failed", values },
	);
}
