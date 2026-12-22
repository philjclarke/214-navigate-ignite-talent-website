import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Our Mission and the three pages inside it. Each test skips until its page
 * is published, and runs on a release when PREVIEW_URL is set, like
 * universities.spec.ts.
 */
const MISSION = "/mission";
const NEET = "/mission/neet";
const MILBURN = "/mission/milburn";
const IMPACT = "/mission/impact";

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

test("the mission leads to each of its pages, and back", async ({ page }) => {
	await open(page, MISSION);
	for (const [name, route] of [
		["What NEET means", NEET],
		["The Milburn review", MILBURN],
		["How we’ll measure impact", IMPACT],
	]) {
		await page.getByRole("main").getByRole("link", { name }).click();
		await expect(page).toHaveURL(route);
		await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Our Mission" }).click();
		await expect(page).toHaveURL(MISSION);
	}
});

test("the home page links to both explainers", async ({ page }) => {
	await open(page, MISSION);
	await page.goto("/");
	await expect(page.getByRole("main").locator(`a[href="${NEET}"]`)).toBeVisible();
	await expect(page.getByRole("main").locator(`a[href="${MILBURN}"]`)).toBeVisible();
});

test("the student's question opens from the keyboard", async ({ page }) => {
	await open(page, NEET);
	const answer = page.getByRole("heading", { name: "What the vacancy could show" });
	await expect(answer).toBeHidden();
	await page.locator("summary", { hasText: "Show what would help" }).focus();
	await page.keyboard.press("Enter");
	await expect(answer).toBeVisible();
	await expect(page.getByRole("term")).toHaveText(["Shift times", "Travel", "Named contact"]);
});

test("a national figure never shows without its source", async ({ page }) => {
	await open(page, NEET);
	const figure = await page.getByText("959,000").count();
	await expect(page.getByRole("main").getByRole("link", { name: /Office for National Statistics/ })).toHaveCount(figure);
});

test("whose proposals, recommendations and decisions they are is clear", async ({ page }) => {
	await open(page, MILBURN);
	for (const name of ["Ignite Talent’s proposed responses", "What the review recommends", "What the government has decided", "Policy timeline"]) {
		await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
	}
	const events = page.getByRole("main").getByRole("listitem").filter({ has: page.locator("time") });
	const count = await events.count();
	expect(count).toBeGreaterThan(3);
	await expect(events.locator('a[href^="https://www.gov.uk/"]')).toHaveCount(count);
	const dates = await events.locator("time").evaluateAll((all) => all.map((time) => time.getAttribute("datetime")!));
	expect(dates).toEqual([...dates].sort());
});

test("the impact page reports no results yet", async ({ page }) => {
	await open(page, IMPACT);
	await expect(page.getByText("We haven’t published a report yet.")).toBeVisible();
	await expect(page.getByRole("main")).not.toContainText(/\d%|\d,\d{3}/);
});

for (const route of [MISSION, NEET, MILBURN, IMPACT]) {
	for (const width of [320, 390, 1440]) {
		test(`${route} fits and is accessible at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await open(page, route);
			await expect(page.locator("h1")).toHaveCount(1);
			if (route === NEET) await page.locator("summary", { hasText: "Show what would help" }).click();
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
			const { violations } = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
				.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
		});
	}
}
