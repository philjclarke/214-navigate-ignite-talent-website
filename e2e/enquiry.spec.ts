import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/* The enquiry form's states, without depending on published products. */

async function fill(page: Page, email: string) {
	await page.goto("/contact?market=universities");
	await expect(page.getByLabel("Market")).toHaveValue("universities");
	await page.getByLabel("Product").selectOption("help-me-choose");
	await page.getByLabel("What would you like to achieve?").fill("Fill our autumn places");
	await page.getByLabel("Your name").fill("Test Buyer");
	await page.getByLabel("Work email").fill(email);
	await page.getByLabel("Organisation").fill("Example University");
}
const send = (page: Page) => page.getByRole("button", { name: "Request a proposal" });

test("an enquiry is accepted, and says nothing was really sent", async ({ page }) => {
	await fill(page, "buyer@example.com");
	await send(page).click();
	const done = page.getByRole("status");
	await expect(done).toBeFocused();
	await expect(done).toContainText("Test mode: nothing was sent.");
	await expect(done).toContainText("A member of the team will contact you at buyer@example.com.");
});

test("missing answers are listed, linked to their fields, and accessible", async ({ page }) => {
	await page.goto("/contact");
	await send(page).click();
	const summary = page.getByRole("alert").filter({ hasText: "There is a problem" });
	await expect(summary).toBeFocused();
	await expect(summary.getByRole("link")).toHaveCount(5);
	await summary.getByRole("link", { name: "Enter your organisation." }).click();
	await expect(page.getByLabel("Organisation")).toBeFocused();
	const { violations } = await new AxeBuilder({ page }).include("form").analyze();
	expect(violations.map((v) => v.id)).toEqual([]);
});

test("a failed enquiry keeps every answer, and can be sent again", async ({ page }) => {
	await fill(page, "fail@example.com");
	await send(page).click();
	await expect(page.getByText("We couldn’t send your enquiry. Your answers are still here.")).toBeVisible({ timeout: 10_000 });
	await expect(page.getByLabel("Market")).toHaveValue("universities");
	await expect(page.getByLabel("Product")).toHaveValue("help-me-choose");
	await expect(page.getByLabel("What would you like to achieve?")).toHaveValue("Fill our autumn places");
	await page.getByLabel("Work email").fill("buyer@example.com");
	await send(page).click();
	await expect(page.getByRole("status")).toBeVisible();
});

test("a double click sends one request", async ({ page }) => {
	await fill(page, "buyer@example.com");
	let requests = 0;
	page.on("request", (request) => {
		if (request.method() === "POST" && new URL(request.url()).pathname === "/contact") requests++;
	});
	await send(page).dblclick();
	await expect(page.getByRole("status")).toBeVisible();
	expect(requests).toBe(1);
});

test("a product that doesn't exist is ignored in the link", async ({ page }) => {
	await page.goto("/contact?product=not-a-product");
	await expect(page.getByLabel("Product")).toHaveValue("");
});

for (const [route, last] of [
	["/", "You’ll get a proposal with a price."],
	["/contact", "You’ll get a proposal with a price."],
	["/universities", "You’ll get a proposal with a price."],
	["/universities/clearing-recruitment", "You’ll get a proposal with a price."],
	["/how-it-works/campaigns", "You’ll get a proposal with a price."],
	["/network-access", "We’ll confirm the price and what’s included."],
]) {
	test(`${route} says what happens after an enquiry`, async ({ page }) => {
		await page.goto(route);
		await expect(page.getByRole("heading", { name: "What happens next" })).toHaveCount(1);
		await expect(page.getByRole("listitem").filter({ hasText: last })).toBeVisible();
	});
}
