import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { routes } from "./routes";

/* WCAG 2.2 AA (the brief's target), checked by axe at a phone and a desktop width. */
for (const width of [390, 1440]) {
	test.describe(`at ${width}px`, () => {
		test.use({ viewport: { width, height: 900 } });

		for (const route of routes) {
			test(`${route} has no WCAG 2.2 AA violations`, async ({ page }) => {
				await page.goto(route);
				const results = await new AxeBuilder({ page })
					.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
					.analyze();
				const summary = results.violations.map(
					(v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`,
				);
				expect(summary).toEqual([]);
			});
		}
	});
}
