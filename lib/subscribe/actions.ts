"use server";

import { EMAIL, sendOnce, withRetry } from "@/lib/form-guard";
import { getSubscribeAdapter } from "@/lib/subscribe/adapter";
import { SUBSCRIBE_WORDING, TOPICS, type SubscribeState } from "@/lib/subscribe/options";

/** Receives the Observatory sign-up form. */
export async function subscribe(_previous: SubscribeState, form: FormData): Promise<SubscribeState> {
	const text = (name: string, max: number) => String(form.get(name) ?? "").trim().slice(0, max);
	const adapter = getSubscribeAdapter();

	const email = text("email", 254);
	const chosen = form.getAll("topics");
	const topics = TOPICS.filter(({ value }) => chosen.includes(value));

	const errors: Record<string, string> = {};
	if (!EMAIL.test(email)) errors.email = "Enter your email address.";
	if (topics.length === 0) errors.topics = "Choose at least one topic.";
	if (Object.keys(errors).length) return { status: "invalid", errors };

	const sent: SubscribeState = { status: "sent", test: adapter.test, email, topics: topics.map(({ label }) => label) };
	// Anything in the hidden field came from a bot. Pretend it worked.
	if (text("website", 10)) return sent;

	const id = text("form_id", 64) || crypto.randomUUID();
	return sendOnce<SubscribeState>(
		"subscribe",
		id,
		async () => {
			const subscription = {
				id,
				email,
				topics: topics.map(({ value }) => value),
				wordingVersion: SUBSCRIBE_WORDING.version,
				page: text("page", 300) || undefined,
				receivedAt: new Date().toISOString(),
			};
			await withRetry(() => adapter.send(subscription), "subscribe", id);
			return sent;
		},
		{ status: "failed" },
	);
}
