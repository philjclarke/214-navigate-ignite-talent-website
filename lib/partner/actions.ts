"use server";

import { EMAIL, sendOnce, withRetry } from "@/lib/form-guard";
import { getPartnerAdapter } from "@/lib/partner/adapter";
import { PARTNER_FIELDS, type PartnerField, type PartnerState } from "@/lib/partner/options";

/** Receives the partner application form. */
export async function applyToPartner(_previous: PartnerState, form: FormData): Promise<PartnerState> {
	const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
	const adapter = getPartnerAdapter();

	const errors: Record<string, string> = {};
	const answers = {} as Record<PartnerField, string>;
	for (const [name, { max, missing }] of Object.entries(PARTNER_FIELDS) as [PartnerField, { max: number; missing: string }][]) {
		answers[name] = text(name, max);
		if (name === "email" ? !EMAIL.test(answers.email) : !answers[name]) errors[name] = missing;
	}
	if (Object.keys(errors).length) return { status: "invalid", errors };

	const sent: PartnerState = { status: "sent", test: adapter.test, organisation: answers.organisation, email: answers.email };
	// Anything in the hidden field came from a bot. Pretend it worked.
	if (text("website", 10)) return sent;

	const id = text("form_id", 64) || crypto.randomUUID();
	return sendOnce<PartnerState>(
		"partner",
		id,
		async () => {
			const application = { id, answers, receivedAt: new Date().toISOString() };
			await withRetry(() => adapter.send(application), "partner", id);
			return sent;
		},
		{ status: "failed" },
	);
}
