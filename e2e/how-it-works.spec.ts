import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * How It Works, the campaign planner, the examples and the student stories.
 * Each test skips until its page is published, and runs on a release when
 * PREVIEW_URL is set, like universities.spec.ts.
 */
const HOW = "/how-it-works";
const PLANNER = "/how-it-works/campaigns";
const EXAMPLES = "/examples";
const STORIES = "/network/student-experience";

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

test("How It Works pairs five student screens with a decision", async ({ page }) => {
	await open(page, HOW);
	await expect(page.getByRole("heading", { name: "Your decision" })).toHaveCount(5);
	await expect(page.getByRole("table").getByRole("columnheader")).toHaveText(["Measure", "Source", "Reporting period", "Limitations"]);
	await page.getByRole("main").getByRole("link", { name: "Choose what students will do" }).click();
	await expect(page).toHaveURL(PLANNER);
	await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "How It Works" }).click();
	await expect(page).toHaveURL(HOW);
});

test("a chosen campaign plan goes with the enquiry", async ({ page }) => {
	await open(page, PLANNER);
	await expect(page.getByRole("main").getByRole("checkbox")).toHaveCount(12); // eleven components, and marketing consent
	await page.getByRole("checkbox", { name: "Surveys or polls" }).check();
	await page.getByRole("checkbox", { name: "Email", exact: true }).check();
	await expect(page.locator('input[name="plan"]')).toHaveValue("Email; Surveys or polls");
	await page.getByRole("checkbox", { name: "Email", exact: true }).uncheck();
	await expect(page.locator('input[name="plan"]')).toHaveValue("Surveys or polls");
	await page.getByLabel("Market").selectOption("employers");
	await page.getByLabel("Product").selectOption("help-me-choose");
	await page.getByLabel("Your name").fill("Test Buyer");
	await page.getByLabel("Work email").fill("buyer@example.com");
	await page.getByLabel("Organisation").fill("Example Organisation");
	await page.getByRole("button", { name: "Request a proposal" }).click();
	await expect(page.getByText("We’ve received your enquiry")).toBeVisible();
});

test("examples can be filtered by market and lead to the product", async ({ page }) => {
	await open(page, EXAMPLES);
	const cards = page.getByRole("main").getByRole("list").last().getByRole("listitem");
	await expect(cards).toHaveCount(9);
	await page.getByRole("button", { name: "Universities" }).click();
	await expect(cards).toHaveCount(4);
	await expect(page.getByText("4 illustrative examples")).toBeVisible();
	await cards.getByRole("link", { name: "Clearing Recruitment" }).click();
	await expect(page).toHaveURL("/universities/clearing-recruitment");
});

test("a product opens its own story, which returns to it", async ({ page }) => {
	await open(page, STORIES);
	await page.goto("/universities/clearing-recruitment");
	await page.getByRole("link", { name: "Experience it as a student" }).last().click();
	await expect(page).toHaveURL(`${STORIES}?product=clearing-recruitment`);
	await expect(page.getByRole("heading", { name: "Does the course still have places?" })).toBeVisible();
	await page.getByRole("link", { name: "Return to Clearing Recruitment" }).click();
	await expect(page).toHaveURL("/universities/clearing-recruitment");
});

test("a story can be stepped through, back and restarted from the keyboard", async ({ page }) => {
	await open(page, STORIES);
	await expect(page.getByText("Step 1 of 2")).toBeVisible();
	await page.getByRole("radio", { name: "Louder music" }).focus();
	await page.keyboard.press("Space");
	await expect(page.getByText("Everyone would still be hearing music")).toBeVisible();
	await page.getByRole("button", { name: "Next" }).focus();
	await page.keyboard.press("Enter");
	await expect(page.getByRole("heading", { name: "Reserve a mock open day slot" })).toBeFocused();
	await expect(page.getByText("counted separately from the activity completion")).toBeVisible();
	await page.getByRole("button", { name: "Back" }).click();
	await expect(page.getByRole("radio", { name: "Louder music" })).toBeChecked();
	await page.getByRole("button", { name: "Next" }).click();
	await page.getByRole("button", { name: "Restart" }).click();
	await expect(page.getByRole("radio", { name: "Louder music" })).not.toBeChecked();
	await page.getByRole("button", { name: "Read your first payslip" }).click();
	await expect(page.getByRole("heading", { name: "Find the take-home pay" })).toBeFocused();
});

for (const [product, first] of [
	["student-decision-research", "Which would make you consider this university?"],
	["early-careers-research", "Would you apply if the advert left out the shift times?"],
	["entry-level-job-recruitment", "See a shift before you apply"],
	["social-value-campaigns", "Find the take-home pay"],
	["not-a-product", "What’s missing from this experiment?"],
]) {
	test(`the story for ${product} starts in the right place`, async ({ page }) => {
		await open(page, `${STORIES}?product=${product}`);
		await expect(page.getByRole("heading", { name: first })).toBeVisible();
	});
}

test("a nested page isn't also served at the top level", async ({ page }) => {
	await open(page, PLANNER);
	await page.goto("/campaigns");
	await expect(page.locator('meta[name="robots"][content="noindex"]').first()).toBeAttached();
});

for (const route of [HOW, PLANNER, EXAMPLES, STORIES]) {
	for (const width of [320, 390, 1440]) {
		test(`${route} fits and is accessible at ${width}px`, async ({ page }) => {
			await page.setViewportSize({ width, height: 900 });
			await open(page, route);
			await expect(page.locator("h1")).toHaveCount(1);
			if (route === PLANNER) await page.getByRole("checkbox", { name: "Email", exact: true }).check();
			if (route === STORIES) await page.getByRole("radio").first().check();
			expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
			const { violations } = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
				.analyze();
			expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
		});
	}
}
