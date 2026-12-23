import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * Strategic partners, the application form and the colleges page. Each test
 * skips until its page is published, and runs on a release when PREVIEW_URL
 * is set, like universities.spec.ts.
 */
const PARTNERS = "/strategic-partners";
const APPLY = "/strategic-partners/apply";
const COLLEGES = "/network/colleges";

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

async function fill(page: Page, email: string) {
	await page.getByLabel("Organisation").fill("Example Engineering");
	await page.getByLabel("Sector").fill("Manufacturing");
	await page.getByLabel("Your name").fill("Test Partner");
	await page.getByLabel("Work email").fill(email);
	await page.getByLabel("How would students benefit?").fill("Practice for interviews");
	await page.getByLabel("What would you contribute?").fill("Mentors");
}
const send = (page: Page) => page.getByRole("button", { name: "Send application" });

for (const start of ["/", "/products"]) {
	test(`${start} leads to the partner offer before the application`, async ({ page }) => {
		await page.goto(start);
		const offer = page.getByRole("main").getByRole("link", { name: "See what partners get" });
		test.skip((await offer.count()) === 0, "The link to the offer isn't published yet");
		await offer.click();
		await expect(page).toHaveURL(PARTNERS);
	});
}

test("the partners page leads to an application, and keeps campaigns open to everyone", async ({ page }) => {
	await open(page, PARTNERS);
	await expect(page.getByText("No strategic partnership required.")).toBeVisible();
	await page.getByRole("main").getByRole("link", { name: "Apply to become a partner" }).click();
	await expect(page).toHaveURL(APPLY);
});

test("an application is acknowledged once, without promising a place", async ({ page }) => {
	await open(page, APPLY);
	await fill(page, "partner@example.com");
	let requests = 0;
	page.on("request", (request) => {
		if (request.method() === "POST" && new URL(request.url()).pathname === APPLY) requests++;
	});
	await send(page).dblclick();
	const done = page.getByRole("status").filter({ hasText: "received the application" });
	await expect(done).toBeFocused();
	await expect(done).toContainText("Test mode: nothing was sent.");
	await expect(done).toContainText("Applying doesn’t guarantee a place.");
	expect(requests).toBe(1);
});

test("missing answers are listed, linked to their fields, and accessible", async ({ page }) => {
	await open(page, APPLY);
	await send(page).click();
	const summary = page.getByRole("alert").filter({ hasText: "There is a problem" });
	await expect(summary).toBeFocused();
	await expect(summary.getByRole("link")).toHaveCount(6);
	await summary.getByRole("link", { name: "Enter your sector." }).click();
	await expect(page.getByLabel("Sector")).toBeFocused();
	const { violations } = await new AxeBuilder({ page }).include("form").analyze();
	expect(violations.map((v) => v.id)).toEqual([]);
});

test("a failed application keeps every answer, and can be sent again", async ({ page }) => {
	await open(page, APPLY);
	await fill(page, "fail@example.com");
	await send(page).click();
	await expect(page.getByText("We couldn’t send your application. Your answers are still here.")).toBeVisible({ timeout: 10_000 });
	await expect(page.getByLabel("What would you contribute?")).toHaveValue("Mentors");
	await page.getByLabel("Work email").fill("partner@example.com");
	await send(page).click();
	await expect(page.getByRole("status").filter({ hasText: "received the application" })).toBeVisible();
});

test("the colleges page shows five delivery options, and counts completion separately", async ({ page }) => {
	await open(page, COLLEGES);
	const section = page.locator("section").filter({ has: page.getByRole("heading", { name: "Five ways to reach students" }) });
	await expect(section.getByRole("listitem")).toHaveCount(5);
	await expect(page.getByText("never counts as completing it")).toBeVisible();
});

for (const route of [PARTNERS, APPLY, COLLEGES]) {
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
