import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/*
 * The menus, tested on the example header at /brand/frame, which has every
 * link whatever is published.
 */
const desktop = { width: 1440, height: 900 };
const phone = { width: 390, height: 844 };

/** Accessibility problems with a menu open, which the page checks never see. */
async function violations(page: Page) {
	const results = await new AxeBuilder({ page }).include("#example").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
	return results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
}

test("the skip link moves focus to the main content", async ({ page }) => {
	await page.goto("/");
	await page.keyboard.press("Tab");
	await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
	await page.keyboard.press("Enter");
	await expect(page.locator("main#main")).toBeFocused();
});

test.describe("desktop menus", () => {
	test.use({ viewport: desktop });

	for (const name of ["Who We Help", "Solutions"]) {
		test(`${name} has no accessibility violations when open`, async ({ page }) => {
			await page.emulateMedia({ reducedMotion: "reduce" });
			await page.goto("/brand/frame");
			await page.locator("#example").getByRole("button", { name }).click();
			expect(await violations(page)).toEqual([]);
		});
	}

	test("Enter opens a menu, and Escape closes it and returns focus", async ({ page }) => {
		await page.goto("/brand/frame");
		const button = page.locator("#example").getByRole("button", { name: "Solutions" });
		await button.focus();
		await page.keyboard.press("Enter");
		await expect(button).toHaveAttribute("aria-expanded", "true");
		await page.keyboard.press("Tab");
		await expect(page.locator("#example").getByRole("link", { name: "Student Decision Research" })).toBeFocused();
		await page.keyboard.press("Escape");
		await expect(button).toHaveAttribute("aria-expanded", "false");
		await expect(button).toBeFocused();
	});

	test("tabbing out of a menu closes it", async ({ page }) => {
		await page.goto("/brand/frame");
		const button = page.locator("#example").getByRole("button", { name: "Our Network" });
		await button.focus();
		await page.keyboard.press("Enter");
		await expect(button).toHaveAttribute("aria-expanded", "true");
		const links = await page.locator(`[id="${await button.getAttribute("aria-controls")}"] a`).count();
		expect(links).toBeGreaterThan(0);
		for (let i = 0; i <= links; i++) await page.keyboard.press("Tab");
		await expect(button).toHaveAttribute("aria-expanded", "false");
	});

	test("one menu is open at a time, and a click elsewhere closes it", async ({ page }) => {
		await page.goto("/brand/frame");
		const example = page.locator("#example");
		await example.getByRole("button", { name: "Who We Help" }).click();
		await example.getByRole("button", { name: "Observatory" }).click();
		await expect(example.locator("nav button[aria-expanded=true]")).toHaveText("Observatory");
		await page.locator("h1").click();
		await expect(example.locator("nav button[aria-expanded=true]")).toHaveCount(0);
	});
});

test.describe("mobile menu", () => {
	test.use({ viewport: phone });

	test("has no accessibility violations when open", async ({ page }) => {
		await page.goto("/brand/frame");
		const example = page.locator("#example");
		await example.getByRole("button", { name: "Menu" }).click();
		await example.getByRole("button", { name: "Solutions" }).click();
		await expect(example.getByRole("link", { name: "Clearing Recruitment" })).toBeVisible();
		expect(await violations(page)).toEqual([]);
	});

	test("opens as an accordion, and Escape closes it and returns focus", async ({ page }) => {
		await page.goto("/brand/frame");
		const example = page.locator("#example");
		const button = example.getByRole("button", { name: "Menu" });
		await button.click();
		await example.getByRole("button", { name: "Who We Help" }).click();
		await expect(example.getByRole("link", { name: "Universities" })).toBeVisible();
		await page.keyboard.press("Escape");
		await expect(button).toHaveAttribute("aria-expanded", "false");
		await expect(button).toBeFocused();
	});

	test("both actions stay in view without opening the menu", async ({ page }) => {
		await page.goto("/brand/frame");
		const example = page.locator("#example");
		await expect(example.getByRole("link", { name: "Build Your Audience" })).toBeVisible();
		await expect(example.getByRole("link", { name: "Talk to Us" })).toBeVisible();
	});
});
