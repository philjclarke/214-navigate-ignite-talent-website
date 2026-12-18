# Setup notes: Next.js 16, Prismic and Vercel

What we learned setting up this site, so the Navigate website (and any later site) can skip the same problems. The same team maintains both sites: share build conventions, keep brand and services separate.

## Before you start

- **Set the Prismic master locale to English (UK) before creating content.** We created the home page in `en-us`, then switched the master locale. The API then returned no pages, so the site showed nothing and the Vercel build failed. If you have already created content, make an `en-gb` copy of each document.
- **create-next-app needs an empty folder.** Move `_reference/` aside, create the app, then move it back. Keep `_reference/` and `.DS_Store` in `.gitignore`: briefs contain internal notes and figures that aren't approved for publication.
- **Give each site its own dev port**, set in the `dev` script (`next dev --port 3002` here). Use that port for the Prismic preview and slice simulator URLs, so both sites can run at once.

## Next.js 16

- **Projects start with `cacheComponents: true`, so every `generateStaticParams` must return at least one entry.** The `[uid]` page that `prismic init` generates fails the build when the repository has no published pages. Fix, as in `app/[uid]/page.tsx`: return `[{ uid: "home" }]` as a fallback, and redirect `/home` to `/` with `permanentRedirect`.
- **`prismic init` removes `app/page.tsx`.** Recreate it to fetch the page with UID `home`, and add `{ "type": "page", "uid": "home", "path": "/" }` as the first route in `prismic.config.json`.
- **A stray `package-lock.json` in the home folder makes Turbopack guess the wrong root.** Set `turbopack.root: __dirname` in `next.config.ts`.
- If TypeScript rejects `PageProps<"/[uid]">` after adding routes, run `npx next typegen`.

## Vercel

- Link the folder: `npx vercel link --scope philloopdesignos-projects --project <project-name> --yes`.
- Deployment protection is on by default, which suits a private preview. Prismic's webhook can't get through it unless you turn on **Protection Bypass for Automation**:
  `npx vercel project protection enable <project-name> --protection-bypass --protection-bypass-secret <32-character secret>`.
  Then add `?x-vercel-protection-bypass=<secret>` to the webhook URL.

## Publish webhook

The `/api/revalidate` route that Prismic generates accepts any request. Replace it with the version below. It checks the secret Prismic sends in the request body, and refuses everything when the env var isn't set.

1. Generate a secret: `openssl rand -hex 32`.
2. Store it in Vercel as a sensitive Production variable: `npx vercel env add PRISMIC_WEBHOOK_SECRET production --sensitive`.
3. Deploy the route below.
4. Create the webhook with the same secret:
   `npx prismic webhook create "<production URL>/api/revalidate?x-vercel-protection-bypass=<bypass secret>" -n "Vercel production revalidate" -s <secret> -t documentsPublished -t documentsUnpublished`.
5. Test: a request with a wrong secret should get 401, and one with the right secret 200.

Don't commit secrets or paste them into chats. They can be found again in Prismic (Settings → Webhooks) and Vercel (Settings → Deployment Protection).

`app/api/revalidate/route.ts`:

```ts
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { revalidatePrismicPages } from "@prismicio/next";

/**
 * Prismic publish webhook. Prismic sends the webhook's secret in the request
 * body; it must match PRISMIC_WEBHOOK_SECRET (set in Vercel). Requests are
 * refused when the secret is missing or wrong, including when the env var
 * isn't set.
 */
export async function POST(request: Request) {
	const body = await request.json().catch(() => null);

	if (!isAuthorised(body?.secret)) {
		return NextResponse.json({ error: "Invalid secret" }, { status: 401 });
	}

	if (body.type === "api-update") revalidatePrismicPages(body.documents);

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

## Prismic

- The Prismic MCP is set up at user level in Claude Code, so it works in every project once signed in (`/mcp` → prismic → Authenticate).
- Push models (`npx prismic push`) before creating documents that use them.
- Write content changes into a release and publish only after a person has reviewed it.
- Add two previews: localhost on the site's port plus `/api/preview`, and the Vercel URL plus `/api/preview`. Set the slice simulator to localhost plus `/slice-simulator`.

## Shared between sites, and kept separate

| Shared conventions | Separate per site |
| --- | --- |
| Next.js App Router and TypeScript | Brand tokens, fonts and components |
| Tailwind v4, tokens in `@theme` | Prismic repository and content models |
| Prismic layout: `slices/`, `customtypes/`, `prismicio.ts` | Vercel project and environment variables |
| Slice naming, release-based publishing | Analytics properties |
| The revalidate route above | Webhook and bypass secrets |
