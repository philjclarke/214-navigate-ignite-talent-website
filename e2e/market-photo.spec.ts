import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * A market page with a photo in Prismic opens with it, cut at the
 * arrow's angle. Runs on a release when PREVIEW_URL is set, like
 * universities.spec.ts.
 */

const MARKETS = ["/universities", "/employers", "/apprenticeship-providers", "/corporate-social-value"];

test("a market's photo loads and stays clear of the words", async ({ page }) => {
	if (process.env.PREVIEW_URL) {
		await page.goto(process.env.PREVIEW_URL);
		await page.waitForURL((url) => !url.pathname.startsWith("/api/"));
	}
	let found = 0;
	for (const route of MARKETS) {
		await page.goto(route);
		const opening = page.locator("[data-photo-opening]");
		if ((await opening.count()) === 0) continue;
		found += 1;
		await expect(page.locator("h1")).toHaveCount(1);
		const photo = opening.locator("img");
		await expect.poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
		await expect(photo).toHaveAttribute("alt");

		for (const width of [320, 390, 768, 1024, 1280, 1440, 1920]) {
			await page.setViewportSize({ width, height: 900 });
			const gap = await opening.evaluate((element) => {
				const picture = element.lastElementChild!.getBoundingClientRect();
				const lines = [...element.querySelectorAll("[data-words] h1, [data-words] p, [data-words] a")].flatMap((block) => {
					const range = document.createRange();
					range.selectNodeContents(block);
					return [...range.getClientRects()];
				});
				// On a desktop the shard's edge runs from 40% along the top to the bottom left corner.
				return Math.min(
					...lines.map((line) =>
						innerWidth < 1024
							? picture.top - line.bottom
							: picture.left + picture.width * 0.4 * (1 - (line.bottom - picture.top) / picture.height) - line.right,
					),
				);
			});
			expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${route} at ${width}px`).toBeLessThanOrEqual(0);
			expect(gap, `${route} at ${width}px`).toBeGreaterThan(8);
		}
		const { violations } = await new AxeBuilder({ page }).include("main").analyze();
		expect(violations.map((violation) => violation.id)).toEqual([]);
	}
	test.skip(found === 0, "No market has a photo published yet");
});
