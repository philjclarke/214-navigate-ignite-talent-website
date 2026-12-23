import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * The other markets and products, /products and Network Access. Like
 * universities.spec.ts, each test skips until its page is published, and runs
 * on a release when PREVIEW_URL is set.
 */
const MARKETS = ["/employers", "/apprenticeship-providers", "/corporate-social-value"];
const PRODUCTS = [
	["/employers/early-careers-research", "Plan my candidate research"],
	["/employers/apprentice-recruitment", "Recruit apprentices"],
	["/employers/entry-level-job-recruitment", "Recruit for entry-level jobs"],
	["/apprenticeship-providers/apprenticeship-candidate-recruitment", "Plan a candidate campaign"],
	["/corporate-social-value/social-value-campaigns", "Plan a social value campaign"],
];
const PACKAGE = "/network-access";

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

for (const route of [
	"/universities/student-decision-research",
	"/universities/open-day-recruitment",
	"/universities/clearing-recruitment",
	"/universities/course-department-recruitment",
	...PRODUCTS.map(([product]) => product),
]) {
	test(`${route} shows a campaign in three steps and what the buyer sees`, async ({ page }) => {
		await open(page, route);
		const campaign = page.getByRole("region").filter({ hasText: "Illustrative example" });
		test.skip((await campaign.count()) === 0, "Its campaign example isn't published yet");
		await expect(campaign.getByRole("listitem")).toHaveCount(3);
		await expect(campaign.getByRole("heading", { name: "What you see" })).toBeVisible();
		await expect(page.getByRole("link", { name: "Experience it as a student" }).and(page.locator("main a"))).toHaveCount(0);
	});
}

for (const [route, action] of PRODUCTS) {
	test(`${route} leads to an enquiry about it`, async ({ page }) => {
		await open(page, route);
		const [, market, product] = route.split("/");
		await expect(page.getByText("Illustrative example")).toBeVisible();
		await expect(page.getByLabel("Product")).toHaveValue(product);
		await page.getByRole("link", { name: action }).click();
		await expect(page).toHaveURL(`/contact?product=${product}`);
		await expect(page.getByLabel("Product")).toHaveValue(product);
		await expect(page.getByLabel("Market")).toHaveValue(market);
	});
}

test("the products page lists all nine products, each linking to its page", async ({ page }) => {
	await open(page, "/products");
	const cards = page.getByRole("main").getByRole("listitem").filter({ hasText: "Illustrative example" });
	await expect(cards).toHaveCount(9);
	await cards.getByRole("link", { name: "Social Value Campaigns" }).click();
	await expect(page).toHaveURL("/corporate-social-value/social-value-campaigns");
});

test("a product page's link can be copied", async ({ page, context }) => {
	await context.grantPermissions(["clipboard-read", "clipboard-write"]);
	await open(page, PRODUCTS[0][0]);
	await page.getByRole("button", { name: "Copy link" }).click();
	await expect(page.getByText("Link copied")).toBeVisible();
	expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL(PRODUCTS[0][0], page.url()).href);
});

test("a market page offers Network Access, with a tailored price that keeps the market", async ({ page }) => {
	await open(page, PACKAGE);
	await page.goto("/universities");
	await page.getByRole("link", { name: "Request a tailored price" }).click();
	await expect(page).toHaveURL("/contact?product=network-access&market=universities&interest=tailored-price");
	await expect(page.getByLabel("Product")).toHaveValue("network-access");
	await expect(page.getByLabel("Market")).toHaveValue("universities");
	await expect(page.getByLabel("Which locations or specialist audiences do you serve?")).toBeVisible();

	// Any market can buy it, so changing market keeps it.
	await page.getByLabel("Market").selectOption("employers");
	await expect(page.getByLabel("Product")).toHaveValue("network-access");
	await page.getByLabel("Your name").fill("Test Buyer");
	await page.getByLabel("Work email").fill("buyer@example.com");
	await page.getByLabel("Organisation").fill("Example Provider");
	await page.getByRole("button", { name: "Request a proposal" }).click();
	await expect(page.getByRole("status")).toContainText("your enquiry about Network Access Package");
});

for (const width of [320, 390, 1440]) {
	for (const route of [...MARKETS, PRODUCTS[3][0], "/products", PACKAGE]) {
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
