import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePrismicPages } from "@prismicio/next";

/**
 * Prismic publish webhook. Prismic sends the webhook's secret in the request
 * body; it must match PRISMIC_WEBHOOK_SECRET (set in Vercel). Requests are
 * refused when the secret is missing or wrong, including when the env var
 * isn't set.
 */
export async function POST(request: Request) {
	const body = await request.json().catch(() => null);

	if (!isAuthorised(body?.secret)) {
		return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
	}

	if (body.type === "api-update") revalidatePrismicPages(body.documents);

	return NextResponse.json({ revalidated: true, now: Date.now() });
}

function isAuthorised(secret: unknown): boolean {
	const expected = process.env.PRISMIC_WEBHOOK_SECRET;
	if (!expected || typeof secret !== "string") return false;

	const a = Buffer.from(secret);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
}
