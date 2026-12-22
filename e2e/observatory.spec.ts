import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * The Observatory, the Youth Index and the sign-up form. Each test skips
 * until its page is published, and runs on a release when PREVIEW_URL is set,
 * like universities.spec.ts.
 */
const OBSERVATORY = "/observatory";
const INDEX = "/observatory/youth-index";

test.beforeEach(async ({ page }) => {
	if (!process.env.PREVIEW_URL) return;
	await page.goto(process.env.PREVIEW_URL);
	await page.waitForURL((url) => !url.pathname.startsWith("/api/"));
});

async function open(page: Page, route: string) {
	await page.goto(route);
	const missing = await page.locator('meta[name="robots"][content="noindex"]').count();
	test.skip(missing > 0, `${route} isn't published yet`);
}

const send = (page: Page) => page.getByRole("button", { name: "Subscribe" });

test("the Observatory leads to the Youth Index, and back", async ({ page }) => {
	await open(page, OBSERVATORY);
	await page.getByRole("main").getByRole("link", { name: "About the Youth Index" }).click();
	await expect(page).toHaveURL(INDEX);
	await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "The Observatory" }).click();
	await expect(page).toHaveURL(OBSERVATORY);
});

for (const route of [OBSERVATORY, INDEX]) {
	test(`${route} says there are no results, and shows no figures`, async ({ page }) => {
		await open(page, route);
		await expect(page.getByText("there are no results to show")).toBeVisible();
		await expect(page.getByRole("main")).not.toContainText(/\d%|\d,\d{3}/);
	});
}

test("a sign-up is accepted, and says nothing was really sent", async ({ page }) => {
	await open(page, OBSERVATORY);
	await page.getByLabel("Email").fill("reader@example.com");
	await page.getByRole("checkbox", { name: "Youth Index" }).check();
	await page.getByRole("checkbox", { name: "Careers research" }).check();
	let requests = 0;
	page.on("request", (request) => {
		if (request.method() === "POST" && new URL(request.url()).pathname === OBSERVATORY) requests++;
	});
	await send(page).dblclick();
	const done = page.getByRole("status").filter({ hasText: "subscribed" });
	await expect(done).toBeFocused();
	await expect(done).toContainText("Test mode: nothing was sent.");
	await expect(done).toContainText("We’ll email reader@example.com about: Youth Index, Careers research.");
	expect(requests).toBe(1);
});

test("missing answers are listed, linked to their fields, and accessible", async ({ page }) => {
	await open(page, INDEX);
	await send(page).click();
	const summary = page.getByRole("alert").filter({ hasText: "There is a problem" });
	await expect(summary).toBeFocused();
	await expect(summary.getByRole("link")).toHaveCount(2);
	await summary.getByRole("link", { name: "Choose at least one topic." }).click();
	await expect(page.getByRole("checkbox", { name: "Youth Index" })).toBeFocused();
	const { violations } = await new AxeBuilder({ page }).include("form").analyze();
	expect(violations.map((v) => v.id)).toEqual([]);
});

test("a failed sign-up keeps every answer, and can be sent again", async ({ page }) => {
	await open(page, OBSERVATORY);
	await page.getByLabel("Email").fill("fail@example.com");
	await page.getByRole("checkbox", { name: "Annual impact" }).check();
	await send(page).click();
	await expect(page.getByText("We couldn’t subscribe you. Your answers are still here.")).toBeVisible({ timeout: 10_000 });
	await expect(page.getByRole("checkbox", { name: "Annual impact" })).toBeChecked();
	await page.getByLabel("Email").fill("reader@example.com");
	await send(page).click();
	await expect(page.getByText("You’re subscribed.")).toBeVisible();
});

for (const route of [OBSERVATORY, INDEX]) {
	for (const width of [320, 390, 1440]) {
		test(`${route} fits and is accessible at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await open(page, route);
			await expect(page.locator("h1")).toHaveCount(1);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
			const { violations } = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
				.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
		});
	}
}
