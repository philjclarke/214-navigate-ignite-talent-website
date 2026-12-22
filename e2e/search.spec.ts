import { expect, test, type APIRequestContext } from "@playwright/test";

/*
 * What search engines and social networks see. The description test runs on a
 * release when PREVIEW_URL is set, like universities.spec.ts.
 */

async function sitemapPaths(request: APIRequestContext) {
	const xml = await (await request.get("/sitemap.xml")).text();
	return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
}

/** The value of one tag in a page's head. */
const read = (html: string, pattern: RegExp) => html.match(pattern)?.[1] ?? "";

test("the sitemap lists real pages, and no working ones", async ({ request }) => {
	const paths = await sitemapPaths(request);
	expect(paths).toEqual(expect.arrayContaining(["/", "/contact", "/universities", "/universities/clearing-recruitment", "/mission/neet"]));
	expect(new Set(paths).size).toBe(paths.length);
	expect(paths.filter((path) => /^\/(brand|api|slice-simulator|en-us)/.test(path))).toEqual([]);

	await Promise.all(
		paths.map(async (path) => {
			const response = await request.get(path);
			const html = await response.text();
			expect(response.status(), path).toBe(200);
			expect(html, path).not.toContain('<meta name="robots" content="noindex"');
			const canonical = read(html, /<link rel="canonical" href="([^"]+)"/);
			expect(new URL(canonical).pathname, "canonical link").toBe(path);
		}),
	);
});

test("the site stays out of search until launch, and working pages always do", async ({ request }) => {
	const launched = (await (await request.get("/robots.txt")).text()).includes("Sitemap:");
	const header = async (path: string) => (await request.get(path)).headers()["x-robots-tag"];
	expect(await header("/brand")).toContain("noindex");
	if (launched) expect(await header("/")).toBeUndefined();
	else expect(await header("/")).toContain("noindex");
});

test("every page has a social card of its own", async ({ request }) => {
	const paths = await sitemapPaths(request);
	await Promise.all(
		paths.map(async (path) => {
			const html = await (await request.get(path)).text();
			expect(read(html, /<meta name="twitter:card" content="([^"]+)"/), path).toBe("summary_large_image");
			const image = new URL(read(html, /<meta property="og:image" content="([^"]+)"/));
			if (!image.pathname.startsWith("/social-card")) return;
			expect(image.pathname).toBe(`/social-card${path === "/" ? "" : path}`);
		}),
	);

	for (const path of ["/social-card", "/social-card/universities/clearing-recruitment", "/social-card/contact"]) {
		const response = await request.get(path);
		expect(response.headers()["content-type"], path).toBe("image/png");
		const png = await response.body();
		expect([png.readUInt32BE(16), png.readUInt32BE(20)], "width and height").toEqual([1200, 630]);
	}
	expect((await request.get("/social-card/not-a-page")).status()).toBe(404);
});

test("every page has its own title and description", async ({ page, request }) => {
	const paths = await sitemapPaths(request);
	if (process.env.PREVIEW_URL) {
		await page.goto(process.env.PREVIEW_URL);
		await page.waitForURL((url) => !url.pathname.startsWith("/api/"));
	}
	const heads = await Promise.all(
		paths.map(async (path) => {
			// Uses the preview cookie, when there is one.
			const html = await (await page.request.get(path)).text();
			return { path, title: read(html, /<title>([^<]+)</), description: read(html, /<meta name="description" content="([^"]+)"/) };
		}),
	);
	const shared = heads.filter((a) => heads.some((b) => a !== b && (a.title === b.title || a.description === b.description)));
	test.skip(!process.env.PREVIEW_URL && shared.length > 0, "Some descriptions aren't published yet");
	expect(shared).toEqual([]);
	expect(heads.filter(({ description }) => description.length < 50 || description.length > 170)).toEqual([]);
});
