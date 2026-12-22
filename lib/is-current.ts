import { cacheLife } from "next/cache";

/**
 * Whether a date (YYYY-MM-DD) is today or later in the UK. Checked again every
 * hour, so a dated figure disappears without anyone publishing. No date means no.
 */
export async function isCurrent(expires: string | null): Promise<boolean> {
	"use cache";
	cacheLife("hours");

	if (!expires) return false;
	const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
	return expires >= today;
}
