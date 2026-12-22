import { expect, test } from "@playwright/test";
import { routes, widths } from "./routes";

for (const width of widths) {
	test.describe(`at ${width}px`, () => {
		test.use({ viewport: { width, height: 900 } });

		for (const route of routes) {
			test(`${route} loads cleanly`, async ({ page }) => {
				// Script errors, and failed requests other than link prefetches
				// (a link to a page that doesn't exist yet is reported by the
				// link check below, not here).
				const errors: string[] = [];
				page.on("pageerror", (error) => errors.push(error.message));
				page.on("console", (message) => {
					if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
						errors.push(message.text());
					}
				});
				page.on("response", (response) => {
					const url = new URL(response.url());
					if (response.status() >= 400 && !url.searchParams.has("_rsc")) {
						errors.push(`${response.status()} ${response.url()}`);
					}
				});

				const response = await page.goto(route);
				expect(response?.status(), "HTTP status").toBe(200);

				// Nothing wider than the screen: no sideways scrolling.
				const overflow = await page.evaluate(() => {
					const width = document.documentElement.clientWidth;
					const wide = [...document.querySelectorAll("body *")]
						.filter((el) => el.getBoundingClientRect().right > width + 1)
						.slice(0, 3)
						.map((el) => `${el.tagName.toLowerCase()}.${String(el.className).slice(0, 60)}`);
					return { scrollWidth: document.documentElement.scrollWidth, width, wide };
				});
				expect(overflow.scrollWidth, `wider than the screen: ${overflow.wide.join(", ")}`).toBeLessThanOrEqual(overflow.width);

				await expect(page.locator("h1"), "one H1 per page").toHaveCount(1);
				expect(errors, "console errors").toEqual([]);
			});
		}
	});
}

test("an unknown address shows the not-found page, kept out of search", async ({ page }) => {
	const response = await page.goto("/this-page-does-not-exist");
	await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
	// With Partial Prerendering, `next start` sends the status before the route
	// knows the page is missing, so it answers 200. Vercel answers 404, so only
	// check the status against a deployed site.
	if (process.env.BASE_URL && !process.env.BASE_URL.includes("localhost")) expect(response?.status()).toBe(404);
});

/*
 * Internal links that lead nowhere. Content links to pages that aren't built
 * yet, so this reports them as a warning on the test rather than failing.
 * Set STRICT_LINKS=1 to fail on them (for example before launch).
 */
test("internal links resolve", async ({ page, request }) => {
	const found = new Map<string, string>();
	for (const route of routes) {
		await page.goto(route);
		const hrefs = await page.locator("a[href^='/']").evaluateAll((links) =>
			links.map((a) => a.getAttribute("href") ?? ""),
		);
		for (const href of hrefs) {
			const path = href.split(/[?#]/)[0];
			if (path && !found.has(path)) found.set(path, route);
		}
	}

	const broken: string[] = [];
	for (const [path, from] of found) {
		const response = await request.get(path);
		// A missing page can answer 200 under `next start` once Next has cached it,
		// so also look for the robots tag Next adds to not-found pages: exactly
		// "noindex" (a page hidden on purpose should say "noindex, nofollow").
		const missing = response.status() >= 400 || /<meta name="robots" content="noindex"\/>/.test(await response.text());
		if (missing) broken.push(`${path} (linked from ${from})`);
	}

	if (broken.length) {
		test.info().annotations.push({ type: "warning", description: `Links to missing pages: ${broken.join("; ")}` });
		console.warn(`Links to missing pages:\n  ${broken.join("\n  ")}`);
	}
	if (process.env.STRICT_LINKS) expect(broken).toEqual([]);
});
