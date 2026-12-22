# Setup notes: Next.js 16, Prismic and Vercel

What we learned setting up this site and the Navigate website (`213-navigate-2027-website`), so later sites can skip the same problems. The same team maintains both sites: share build conventions, keep brand and services separate.

## Before you start

- **Set the Prismic master locale to English (UK) before creating content.** We created the home page in `en-us`, then switched the master locale. The API then returned no pages, so the site showed nothing and the Vercel build failed. If you have already created content, make an `en-gb` copy of each document. On an empty repository, the CLI can switch it right after `prismic init`: `prismic locale add en-gb`, `prismic locale set-master en-gb`, then `prismic locale remove en-us`.
- **The Prismic CLI refuses commands without `--task-id` and `--user-intent`.** Get an id with `npx prismic@latest task-id` and pass the same id and a one-sentence intent on every command for that piece of work. They're used for analytics only.
- **create-next-app needs an empty folder.** Move `_reference/` aside, create the app, then move it back. Keep `_reference/` and `.DS_Store` in `.gitignore`: briefs contain internal notes and figures that aren't approved for publication.
- **Give each site its own dev port**, set in the `dev` script, and use it for the Prismic preview and slice simulator URLs, so the sites can run at once. Ports in use: 3000–3001 other projects, **3002 Ignite Talent**, **3003 Navigate**. `prismic init` sets the preview to port 3000, so replace it.
- **`prismic push` refuses uncommitted model files.** Commit `customtypes/` and `slices/` first. Don't use `--force`.

## Next.js 16

- **Projects start with `cacheComponents: true`, so every `generateStaticParams` must return at least one entry.** The `[uid]` page that `prismic init` generates fails the build when the repository has no published pages. Fix, as in `app/[uid]/page.tsx`: return `[{ uid: "home" }]` as a fallback, and redirect `/home` to `/` with `permanentRedirect`.
- **`prismic init` removes `app/page.tsx`.** Recreate it to fetch the page with UID `home`, and add `{ "type": "page", "uid": "home", "path": "/" }` as the first route in `prismic.config.json`.
- **A cached 404 can outlive a page's first publish.** The generated pages throw `notFound()` inside a `"use cache"` function with `cacheLife("max")`, and tag the entry only with the IDs of documents they found. A "not found" result therefore has no tag, and the publish webhook can't clear it: a page requested, or built, before it was published keeps returning 404 until the next deploy. Navigate's production home page did exactly this. Fix, in `lib/get-page.ts`: tag every lookup with a shared `prismic` tag (`PRISMIC_CACHE_TAG` in `prismicio.ts`), return `null` on `NotFoundError` (rethrow anything else, so an outage isn't cached as a missing page), call `notFound()` outside the cache, and have the webhook expire the shared tag.
- **Missing pages return 200 under a local `next start`, but 404 on Vercel.** With Partial Prerendering, the local server sends the status before the route finds out the page is missing. Navigate's production site returns real 404s (checked 22 December 2026). Check status codes on a deployment, not locally.
- **A build soon after publishing can use old content.** Next saves `fetch` responses in `.next/cache` for 15 minutes and reuses them in the next build, including Prismic's answer to "which version is published?". Fix, in `prismicio.ts`: give the client `fetchOptions: { cache: "no-store" }`. Lookups are still cached by `"use cache"`, which the webhook can expire. Navigate's client should be checked for the same problem.
- **A field added to an existing type or slice is `undefined` until the document is saved again**, though the generated types say otherwise. For a group, use `?? []`, or the build fails on content that is already published.
- **A content type with nothing published throws, rather than "not found".** Prismic's API doesn't know the type's fields until something is published, and rejects a UID query with a `ParsingError` ("unexpected field"). Treat that as missing too: see `isMissing` in `lib/get-page.ts` below.
- **Declare a light-only design from the start.** Safari's Adaptive Dark Mode darkens sites that have no dark appearance of their own. Set `colorScheme: "only light"` in the layout's `viewport` export and `color-scheme: only light` on `:root`.
- **Reading the query string needs a Suspense boundary.** To keep a page static, read it in a small Client Component inside `<Suspense>`.
- **Client Components can't import modules that use `next/cache`.** Keep shared types and constants in a separate file.
- **A stray `package-lock.json` in the home folder makes Turbopack guess the wrong root.** Set `turbopack.root: __dirname` in `next.config.ts`.
- If TypeScript rejects `PageProps<"/[uid]">` after adding routes, run `npx next typegen` (or `npm run build`, which generates the route types).

## Vercel

- Link the folder: `npx vercel link --scope philloopdesignos-projects --project <project-name> --yes`.
- Deployment protection is on by default, which suits a private preview. Prismic's webhook can't get through it unless you turn on **Protection Bypass for Automation**:
  `npx vercel project protection enable <project-name> --protection-bypass --protection-bypass-secret <32-character secret>`.
  Then add `?x-vercel-protection-bypass=<secret>` to the webhook URL.
- **Check a protected deployment from the terminal** with `npx vercel curl <path>` (add `--deployment <url>` for a branch preview). It handles the bypass for you.
- **An environment variable added after a deploy needs a redeploy** before the site sees it: `npx vercel redeploy <deployment url> --target production`.

## Publish webhook

The `/api/revalidate` route that Prismic generates accepts any request. Replace it with the version below. It checks the secret Prismic sends in the request body, refuses everything when the env var isn't set, and expires every cached Prismic lookup on each publish.

1. Generate the secrets inside the commands that use them (for example into a private temporary file, deleted afterwards), so they never appear in a chat or a log.
2. Store the webhook secret in Vercel as a sensitive Production variable: `npx vercel env add PRISMIC_WEBHOOK_SECRET production --sensitive` (it reads the value from stdin).
3. Deploy the route below, with `lib/get-page.ts`.
4. Create the webhook with the same secret:
   `npx prismic webhook create "<production URL>/api/revalidate?x-vercel-protection-bypass=<bypass secret>" -n "Vercel production revalidate" -s <secret> -t documentsPublished -t documentsUnpublished`.
5. Test: a request with a wrong secret should get 401, and one with the right secret 200.

Don't commit secrets or paste them into chats. They can be found again in Prismic (Settings → Webhooks) and Vercel (Settings → Deployment Protection).

`app/api/revalidate/route.ts`:

```ts
import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { PRISMIC_CACHE_TAG } from "@/prismicio";

export async function POST(request: Request) {
	const body = await request.json().catch(() => null);

	if (!isAuthorised(body?.secret)) {
		return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
	}

	// Expire every cached Prismic lookup, not only the published documents:
	// lookups that found nothing have no document tag, and would otherwise keep
	// serving a 404 for a newly published page.
	if (body.type === "api-update") revalidateTag(PRISMIC_CACHE_TAG, { expire: 0 });

	return NextResponse.json({ revalidated: true, now: Date.now() });
}

function isAuthorised(secret: unknown): boolean {
	const expected = process.env.PRISMIC_WEBHOOK_SECRET;
	if (!expected || typeof secret !== "string") return false;

	const a = Buffer.from(secret);
	const b = Buffer.from(expected);
	return a.length === b.length && timingSafeEqual(a, b);
}
```

`lib/get-page.ts`:

```ts
import { cacheLife, cacheTag } from "next/cache";
import { NotFoundError, ParsingError } from "@prismicio/client";
import { cacheTagPrismicPages } from "@prismicio/next";
import { createClient, PRISMIC_CACHE_TAG } from "@/prismicio";

export async function getPage(uid: string, ref?: string) {
	"use cache";
	cacheLife("max");
	cacheTag(PRISMIC_CACHE_TAG);

	try {
		const page = await createClient().getByUID("page", uid, { ref });
		cacheTagPrismicPages([page]);
		return page;
	} catch (error) {
		if (isMissing(error)) return null;
		throw error;
	}
}

/**
 * True when the document doesn't exist. That includes a type with no
 * published documents yet: Prismic's API doesn't know its fields until then,
 * and rejects a UID query with "unexpected field". Any other parsing error is
 * a real fault and still throws.
 */
export function isMissing(error: unknown): boolean {
	if (error instanceof NotFoundError) return true;
	return error instanceof ParsingError && error.message.includes("unexpected field");
}
```

Pages call `const page = await getPage(uid, await getPreviewRef()); if (!page) notFound();`.

## Prismic

- The Prismic MCP is set up at user level in Claude Code, so it works in every project once signed in (`/mcp` → prismic → Authenticate). The CLI's `prismic mcp call <tool>` works without it.
- Push models (`npx prismic push`) before creating documents that use them.
- Write content changes into a release and publish only after a person has reviewed it.
- Add two previews: localhost on the site's port plus `/api/preview`, and the Vercel URL plus `/api/preview`. Set the slice simulator to localhost plus `/slice-simulator`.
- Web links accept relative paths such as `/colleges`, so internal links don't need a domain.
- **Merge code before publishing content that depends on it.** Production shows slices it has no code for as missing. This happened on Navigate. For the same reason, preview a new slice on localhost until its branch is merged.
- **Release preview links are snapshots.** They don't show edits made after the link was created. Get a new link after each change.
- **A relationship field used in a route can point to only one content type.** Prismic's route resolver rejects a field that allows several. Navigate uses separate `hub` and `parent` fields for `/:hub?/:parent?/:uid`.
- **An image with no alt text in Prismic renders with no `alt` attribute,** which fails accessibility checks. Pass `fallbackAlt=""` to `PrismicNextImage`, or `alt=""` when the image is decorative.
- **To hand a repository to a client, transfer ownership** in Settings → Users. The repository name stays the same, so the code doesn't change. The plan and the card on file stay with the repository. Ask the new owner to keep you as an Administrator.

- **Release edits can miss the preview.** The MCP's older `update_document` saves an edit without refreshing the release preview. Use `update_documents`, which does both.

## Before building templates

Navigate did most of these partway through, and had to go back over finished pages.

- **Write a `CLAUDE.md`** with the project's rules: source of truth for copy, design rules, commands and how to publish.
- **Protect `main`** and require a pull request with passing checks. Navigate's `.github/workflows` runs lint, type-check, build and browser tests.
- **Add Playwright and axe tests early** (Navigate's `e2e/`): layout at several widths, WCAG 2.1 AA checks and one H1 per page.
- **The tests read published content, so publishing can break them.** On Navigate, an accessibility failure appeared only once the photos were published. Run the tests again after each release.
- **Agree the basics first:** one set of heading sizes, one card style, one button colour and three image shapes. Keep them as tokens and shared classes.
- **Build a slice gallery** (Navigate's `/brand/slices`). It shows every slice with real content, gives the tests something to check, and produces the thumbnails for Prismic's slice picker (`scripts/slice-screenshots.mjs`).
- **Build breadcrumbs as one shared component,** with `BreadcrumbList` structured data.

## Sending the forms by email

The enquiry, sign-up and partner forms email their answers to the team through Resend (`lib/mailer.ts`). Nothing goes to the person who filled the form in. Until the settings below are in place, every form stays in test mode, says so and sends nothing.

1. In Resend, create an API key for Ignite Talent only, with sending access. Keep it separate from Navigate's.
2. In Vercel, add these for Production, and for Preview too if you want to test there:
   - `FORMS_ADAPTER`: `resend`
   - `RESEND_API_KEY`: the key
   - `FORMS_TO`: who gets every form, separated by commas
   - optional `ENQUIRY_TO`, `SUBSCRIBE_TO` and `PARTNER_TO`, to send one form somewhere else
   - optional `FORMS_FROM`: the sender, such as `Ignite Talent <website@example.com>`, on a domain verified in Resend
3. Redeploy. The test-mode note is part of the built pages, so it stays until you do.

Without `FORMS_FROM`, mail comes from Resend's test sender, which delivers only to the Resend account's own address. To go back to test mode, remove `FORMS_ADAPTER` and redeploy.

Before launch:

- The limit on repeat sends is held in each server's memory (`lib/form-guard.ts`), so it needs a shared store.
- Sign-ups arrive as emails, not as a mailing list. Set up a way to unsubscribe before emailing anyone on it.

## Launching

The site tells search engines not to list it until you turn that off. On launch day:

1. Connect the domain in Vercel and make it the production domain. Canonical links, the sitemap and social cards follow it.
2. Set `SITE_LAUNCHED` to `true` in Vercel, for Production only.
3. Turn off deployment protection for production, then redeploy. The setting is read during the build.
4. Check that the home page no longer sends an `X-Robots-Tag` header and that `/robots.txt` lists the sitemap, then submit the sitemap to Google Search Console.

## Shared between sites, and kept separate

| Shared conventions | Separate per site |
| --- | --- |
| Next.js App Router and TypeScript | Brand tokens, fonts and components |
| Tailwind v4, tokens in `@theme` | Prismic repository and content models |
| Prismic layout: `slices/`, `customtypes/`, `prismicio.ts`, `lib/get-page.ts` | Vercel project and environment variables |
| Slice naming, release-based publishing | Analytics properties |
| The revalidate route above | Webhook and bypass secrets |
