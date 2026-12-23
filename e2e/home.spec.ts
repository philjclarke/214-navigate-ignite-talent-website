import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * The home page. Skips until the full page is published, and runs on a
 * release when PREVIEW_URL is set, like universities.spec.ts.
 */
/** The old heading stays until the new one is published. */
const CHOICES_HEADING = /^(Who we help|What would you like to do\?)$/;
const CHOICES = ["Universities", "Employers", "Apprenticeship Providers", "Corporate Social Value"];

test.beforeEach(async ({ page }) => {
	if (process.env.PREVIEW_URL) {
		await page.goto(process.env.PREVIEW_URL);
		await page.waitForURL((url) => !url.pathname.startsWith("/api/"));
	}
	await page.goto("/");
	const ready = await page.getByRole("heading", { name: CHOICES_HEADING }).count();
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

test("on a phone the choices come before the photo", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const choices = await page.getByRole("heading", { name: CHOICES_HEADING }).boundingBox();
	const photo = await page.locator('main [class*="aspect-square"]').first().boundingBox();
	expect(choices!.y).toBeLessThan(photo!.y);
});

test("the example says who the campaign is for and what they see", async ({ page }) => {
	const section = page.locator('[data-slice-type="example_journey"]');
	test.skip((await section.getAttribute("data-slice-variation")) !== "campaign", "The new example isn't published yet");
	await expect(section).toContainText("for an employer");
	const example = section.getByRole("region");
	await expect(example).toContainText("Illustrative example");
	await expect(example.getByRole("listitem")).toHaveCount(3);
	await expect(example.getByRole("heading", { name: "What you see" })).toBeVisible();
	await section.getByRole("link", { name: "See the full example" }).click();
	await expect(page).toHaveURL("/how-it-works");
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

/** Loads the home page as if a clip had been added in Prismic, and counts how often it's fetched. */
async function openWithClip(page: Page) {
	const fetched: string[] = [];
	await page.route("**/test-clip.webm", (route) => {
		fetched.push(route.request().url());
		return route.fulfill({ path: "e2e/fixtures/clip.webm", contentType: "video/webm" });
	});
	await page.route(
		(url) => url.pathname === "/",
		async (route) => {
			// Next.js also fetches the page in the background, in another format.
			if (route.request().resourceType() !== "document") return route.continue();
			const response = await route.fetch();
			const html = await response.text();
			// The clip's address, or null, as the server hands it to the browser.
			const body = html.replace(/\{\\"src\\":(null|\\"[^"]*\\")\}/, '{\\"src\\":\\"/test-clip.webm\\"}');
			expect(body).toContain("/test-clip.webm");
			return route.fulfill({ response, body });
		},
	);
	await page.goto("/");
	return fetched;
}

test("the clip beside the headline plays and can be paused from the keyboard", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await openWithClip(page);
	const pause = page.getByRole("button", { name: "Pause the video" });
	await expect(pause).toBeVisible();
	const video = page.locator("main video");
	expect(await video.evaluate((clip: HTMLVideoElement) => [clip.muted, clip.loop, clip.paused])).toEqual([true, true, false]);
	await pause.press("Enter");
	const play = page.getByRole("button", { name: "Play the video" });
	await expect(play).toBeFocused();
	expect(await video.evaluate((clip: HTMLVideoElement) => clip.paused)).toBe(true);
	const { violations } = await new AxeBuilder({ page }).include("main section").analyze();
	expect(violations.map(({ id }) => id)).toEqual([]);
	await play.press("Enter");
	await expect(pause).toBeVisible();
});

/** Long enough for the page to start and ask for a clip. Prismic's preview bar never lets the network go idle. */
async function settle(page: Page) {
	await page.waitForLoadState("load");
	await page.waitForTimeout(1500);
}

test("the clip is never fetched on a phone or with reduced motion", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	const fetched = await openWithClip(page);
	await settle(page);
	expect(fetched).toEqual([]);
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.reload();
	await settle(page);
	expect(fetched).toEqual([]);
	await expect(page.locator("main video")).toHaveCount(0);
});
