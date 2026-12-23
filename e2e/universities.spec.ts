import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * The brief's acceptance test: a university buyer reaches Clearing, sees who
 * controls course availability and sends a correctly tagged enquiry.
 *
 * The pages are in Prismic, so these tests skip until they are published. To
 * run them on a release first, set PREVIEW_URL to its preview link, with
 * BASE_URL on the same host.
 */
const MARKET = "/universities";
const PRODUCT = "/universities/clearing-recruitment";

test.beforeEach(async ({ page }) => {
	// The whole suite sends from one address, which can reach the spam limit
	// (lib/form-guard.ts). These sends come from an address of their own.
	const sender = `198.51.100.${test.info().workerIndex % 250}`;
	await page.route("**/*", (route) =>
		route.request().method() === "POST"
			? route.fallback({ headers: { ...route.request().headers(), "x-forwarded-for": sender } })
			: route.fallback(),
	);
	if (process.env.PREVIEW_URL) {
		await page.goto(process.env.PREVIEW_URL);
		await page.waitForURL((url) => !url.pathname.startsWith("/api/"));
	}
	await page.goto(PRODUCT);
	const missing = await page.locator('meta[name="robots"][content="noindex"]').count();
	test.skip(missing > 0, "Clearing Recruitment isn't published yet");
});

async function fillContact(page: Page, email = "buyer@example.com") {
	await page.getByLabel("Your name").fill("Test Buyer");
	await page.getByLabel("Work email").fill(email);
	await page.getByLabel("Organisation").fill("Example University");
}

test("Clearing is two clicks from the market page to the enquiry", async ({ page }) => {
	await page.goto(MARKET);
	await page.getByRole("main").getByRole("link", { name: "Clearing Recruitment" }).click();
	await expect(page.getByRole("heading", { level: 1 })).toHaveText("Clearing Recruitment");
	await expect(page.getByText("a named person who can pause the campaign")).toBeVisible();
	await page.getByRole("link", { name: "Plan my Clearing campaign" }).click();
	await expect(page).toHaveURL("/contact?product=clearing-recruitment");
	await expect(page.getByLabel("Product")).toHaveValue("clearing-recruitment");
	await expect(page.getByLabel("Market")).toHaveValue("universities");
	await expect(page.getByLabel("Who will confirm availability and how often?")).toBeVisible();

	await fillContact(page);
	await page.getByRole("button", { name: "Request a proposal" }).click();
	await expect(page.getByRole("status")).toContainText("your enquiry about Clearing Recruitment");
	await expect(page.getByRole("status")).toContainText("buyer@example.com");
});

test("a buyer who hasn't chosen a campaign can enquire from the market page", async ({ page }) => {
	await page.goto(MARKET);
	await expect(page.getByLabel("Market")).toHaveValue("universities");
	await page.getByLabel("Product").selectOption("help-me-choose");
	await fillContact(page, "undecided@example.com");
	await page.getByRole("button", { name: "Request a proposal" }).click();
	await expect(page.getByRole("status")).toContainText("undecided@example.com");

	await page.goto(MARKET);
	await page.getByRole("main").getByRole("link", { name: "Request a proposal" }).click();
	await expect(page).toHaveURL("/contact?market=universities");
	await expect(page.getByLabel("Market")).toHaveValue("universities");
});

test("a product page leads to the market's other products, and not to itself", async ({ page }) => {
	const others = page.locator("section", { has: page.getByRole("heading", { name: "Other campaigns" }) });
	await expect(others.getByRole("link")).toHaveCount(3);
	await expect(others.getByRole("link", { name: "Clearing Recruitment" })).toHaveCount(0);
	await others.getByRole("link", { name: "Open Day Recruitment" }).click();
	await expect(page).toHaveURL("/universities/open-day-recruitment");
});

test("the form on a product page starts on that product, and can be changed", async ({ page }) => {
	await expect(page.getByLabel("Product")).toHaveValue("clearing-recruitment");
	await page.getByLabel("Market").selectOption("employers");
	await expect(page.getByLabel("Product")).toHaveValue("");
	await page.getByLabel("Product").selectOption("clearing-recruitment");
	await expect(page.getByLabel("Market")).toHaveValue("universities");
});

for (const width of [320, 390, 1440]) {
	for (const route of [MARKET, PRODUCT, "/contact?product=clearing-recruitment"]) {
		test(`${route} fits and is accessible at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await page.goto(route);
			await expect(page.locator("h1")).toHaveCount(1);
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
			const { violations } = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
				.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
		});
	}
}
