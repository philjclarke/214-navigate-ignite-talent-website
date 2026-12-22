import { defineConfig, devices } from "@playwright/test";

/*
 * End-to-end checks against a production build (`next build` + `next start`)
 * on port 3102, away from the dev server on 3002. Set BASE_URL to test a
 * site that is already running instead.
 */
const port = 3102;
const baseURL = process.env.BASE_URL ?? `http://localhost:${port}`;

export default defineConfig({
	testDir: "e2e",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
	use: {
		baseURL,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: `npm run build && npx next start --port ${port}`,
				url: baseURL,
				// Never send real email from a test, whatever .env.local says.
				env: { FORMS_ADAPTER: "sandbox" },
				reuseExistingServer: !process.env.CI,
				timeout: 240_000,
			},
});
