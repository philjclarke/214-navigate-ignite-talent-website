import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * The home page. Skips until the full page is published, and runs on a
 * release when PREVIEW_URL is set, like universities.spec.ts.
 */
const CHOICES = ["Universities", "Employers", "Apprenticeship Providers", "Corporate Social Value"];

test.beforeEach(async ({ page }) => {
	if (process.env.PREVIEW_URL) {
		await page.goto(process.env.PREVIEW_URL);
		await page.waitForURL((url) => !url.pathname.startsWith("/api/"));
	}
	await page.goto("/");
	const ready = await page.getByRole("heading", { name: "What would you like to do?" }).count();
	test.skip(ready === 0, "The full home page isn't published yet");
});

test("Clearing is two clicks from the home page", async ({ page }) => {
	const main = page.getByRole("main");
	for (const name of CHOICES) await expect(main.getByRole("link", { name, exact: true })).toBeVisible();
	await main.getByRole("link", { name: "Universities", exact: true }).click();
	await main.getByRole("link", { name: "Clearing Recruitment" }).click();
	await expect(page).toHaveURL("/universities/clearing-recruitment");
});

test("every link in the page leads somewhere", async ({ page, request }) => {
	const hrefs = await page.locator('main a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
	expect(hrefs.length).toBeGreaterThan(4);
	for (const href of new Set(hrefs)) {
		expect(await (await request.get(href)).text(), href).not.toContain('content="noindex"');
	}
});

test("on a phone the choices come before the portrait", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const choices = await page.getByRole("heading", { name: "What would you like to do?" }).boundingBox();
	const portrait = await page.locator('main [class*="aspect-[4/5]"]').first().boundingBox();
	expect(choices!.y).toBeLessThan(portrait!.y);
});

test("an enquiry can be sent from the home page", async ({ page }) => {
	await page.getByLabel("Market").selectOption("help-me-choose");
	await page.getByLabel("Product").selectOption("help-me-choose");
	await page.getByLabel("Your name").fill("Test Buyer");
	await page.getByLabel("Work email").fill("buyer@example.com");
	await page.getByLabel("Organisation").fill("Example Organisation");
	await page.getByRole("button", { name: "Request a proposal" }).click();
	await expect(page.getByRole("status")).toContainText("We’ve received your enquiry");
});

for (const width of [320, 390, 768, 1440]) {
	test(`the home page fits and is accessible at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await expect(page.locator("h1")).toHaveCount(1);
		expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
		const { violations } = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
			.analyze();
		expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
	});
}

test("each buyer choice says it leads somewhere, and that row is clickable", async ({ page }) => {
	await page.goto("/");
	const actions = page.getByRole("main").getByText("See campaigns", { exact: true });
	await expect(actions).toHaveCount(4);
	await actions.first().scrollIntoViewIfNeeded();
	const box = (await actions.first().boundingBox())!;
	await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
	await expect(page).toHaveURL(/\/universities$/);
});
