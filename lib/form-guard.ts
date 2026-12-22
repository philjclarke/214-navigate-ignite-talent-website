import "server-only";
import { headers } from "next/headers";

/*
 * What every form's server action shares: a limit on how often one address
 * can send each form, and a record of ids, so a double click or a retry counts once.
 *
 * Both are in this server's memory: enough for test mode, but they need a
 * shared store before anything is really sent.
 */

const sending = new Map<string, Promise<unknown>>();
const recent = new Map<string, number[]>();
const LIMIT = 8;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REMEMBERED = 1000;

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Runs `send` once for each id and returns the same result to every repeat.
 * Returns `failed` when this address has sent too often, or when `send`
 * throws, and then forgets the id, so trying again really sends.
 */
export function sendOnce<State>(form: string, id: string, send: () => Promise<State>, failed: State): Promise<State> {
	const earlier = sending.get(id);
	if (earlier) return earlier as Promise<State>;

	// Remembered before anything is awaited, so two sends at the same moment are one.
	const result = isAllowed(form)
		.then((allowed) => (allowed ? send() : Promise.reject(new Error("Too many sends"))))
		.catch(() => {
			sending.delete(id);
			return failed;
		});
	remember(sending, id, result);
	return result;
}

async function isAllowed(form: string) {
	const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
	const sender = `${form} ${ip}`;
	const now = Date.now();
	const times = (recent.get(sender) ?? []).filter((time) => now - time < WINDOW_MS);
	if (times.length >= LIMIT) return false;
	remember(recent, sender, [...times, now]);
	return true;
}

/** Up to three attempts, waiting longer between each. Throws after the last. */
export async function withRetry(send: () => Promise<void>, label: string, id: string) {
	for (let attempt = 1; ; attempt++) {
		try {
			return await send();
		} catch (error) {
			if (attempt >= 3) {
				console.error(`[${label}] could not be sent`, { id });
				throw error;
			}
			await new Promise((resolve) => setTimeout(resolve, 200 * 2 ** attempt));
		}
	}
}

/** Adds to a map, dropping its oldest entry when full. */
function remember<T>(map: Map<string, T>, key: string, value: T) {
	map.delete(key);
	map.set(key, value);
	if (map.size > MAX_REMEMBERED) map.delete(map.keys().next().value!);
}
