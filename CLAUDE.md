@AGENTS.md

# Ignite Talent website: working rules

Commercial site for organisations that commission campaigns for college students: universities, employers, apprenticeship providers and corporate social value teams. Next.js 16 (App Router, Cache Components), Prismic, Tailwind 4, Vercel. See [README.md](README.md) for services, and [docs/setup-notes.md](docs/setup-notes.md) for problems already solved: read it before setup, caching, routing or publishing work.

**This repository is public.** Never commit secrets, `.env*` files, unapproved figures, client names, student data or anything from `_reference/`. Don't quote the brief's internal notes in code, commits or pull requests.

## Source of truth

- The brief is `_reference/Claude Brief/Ignite-Talent-Brief.html` (git-ignored). The brochure PDF beside it is a draft.
- Use the brief's copy word for word. If a section needs copy the brief doesn't have, build it with what exists and list the gap for the owner. Don't write marketing copy to fill it.
- Paragraphs marked "Internal reference", "Editorial note" or "Commercial note" are instructions, never page copy.
- The brief's deliverables, examples and reporting arrangements are proposals awaiting commercial sign-off. Say so when building from them.

## Content rules

- Never invent claims, figures, quotes, clients, results, dates or availability. A claim needs a definition, source, reviewer and expiry date, plus fallback copy for when it expires.
- Don't publish the network size figure until its definition, date and source are approved. Use the brief's fallback line.
- Label examples and demos "Illustrative" and use fictional details. Never present mock results as a case study.
- Never imply guaranteed reach, applications or outcomes. Report clicks, applications and starts separately, with who confirmed each.
- Only describe a service as live once it has been verified. No dead login links; until a live service is ready, send people to an enquiry.
- Prices: publish only what the brief approves, worded as it is there. Managed campaigns are priced by proposal.
- Ignite Talent leads, with a quiet "Powered by Navigate". College software sales and student applications stay off this site.
- Never collect student details in forms, and never require a phone number. Keep marketing permission separate from the enquiry. Keep names, emails and free text out of analytics and logs.

## Commands

```bash
npm run dev          # http://localhost:3002 (Prismic preview and slice simulator expect this port)
npm run lint
npx tsc --noEmit
npm run build
npm run test:e2e     # Playwright: layout and accessibility against a production build
```

Run lint, type-check and build before every commit that touches code. Run the browser tests before asking to merge, and again after content is published, because they read live content. Add every new page or template to `e2e/routes.ts`.

## Design rules

- Tokens are in `app/globals.css`. The gradient comes from the logo. The navy is a placeholder until the brand colours are confirmed; don't treat it as final.
- Headings are in Area (`font-heading`, set by the `type-*` styles) and everything else is in Figtree. Area loads from Navigate's Adobe Fonts project in `app/layout.tsx`. Never copy its files into the repository: Adobe's licence doesn't allow it. Area looks lighter than its weight numbers suggest, so headings use 900 and subheadings 800.
- The logo is `public/logo.svg`, and `public/logo-white.svg` on ink, shown through `components/SiteName.tsx`. It already says "Powered by Navigate". The dart alone is the favicon (`app/icon.svg`, `app/favicon.ico`, `app/apple-icon.png`).
- Direction from the brief: oversized grotesk type, deep ink navy, white space, high-contrast monochrome photography.
- The pink, orange and violet gradient is for one purposeful line, a progress marker or an active selection. Never a background or a button. One exception: the shard beside a market page's photo (`components/PhotoOpening.tsx`). Don't use it on other pages.
- Buttons are dark and solid with a clear focus state.
- Headings, cards, buttons, spacing and image shapes are set once and shown at `/brand`: type sizes (`type-display`, `type-title`, `type-heading`, `type-subheading`, `type-lead`, `type-caption`) in `app/globals.css`, everything else in `components/styles.ts`, images through `components/Photo.tsx`. Use these; don't restyle them page by page.
- Space between sections comes from `section` (64px above and below on a phone, 112px on a desktop). Each section must read as its own: put it on a different background from its neighbours (`bg-mist`, `bg-ink`), or give it the `divider` line. Only a section without a heading may carry straight on from a page's opening.
- `card` is only for things that link or can be chosen, and ends with a `CardAction` saying what happens next. Information that isn't a link uses `infoBlock`, which is plain so nobody tries to click it.
- Moving pictures: only the silent clip beside the home page headline (`components/HeroVideo.tsx`). It always has a pause button, never plays for reduced motion or on small screens, and sits over a photo that must also be supplied.
- Corners are square. The home page's H1 is `type-display`; every other H1 is `type-title`.
- Never set text in the gradient or its colours: they fail contrast.
- Menus, the two main actions and the footer come from the Settings document in Prismic. Links to unpublished pages are hidden until the page is published, and previews show them as "page not published". `/brand/frame` shows the full set, from `lib/example-nav.ts`.
- Every page except home and forms starts with `components/Breadcrumbs.tsx`.
- A page inside another, such as `/how-it-works/campaigns`, is an ordinary `page` document with a fixed route in `prismic.config.json`. Add its route there before creating it.
- The student stories are `story` documents, one for each market. A step can be limited to certain products. Choices are fictional, and nothing is sent.
- Markets and products are Prismic documents (`market`, `product`), drawn by `components/MarketPage.tsx` and `app/[uid]/[child]/page.tsx`. Every product ends with the enquiry form. A new page built in code must be added to `CODE_PAGES` in `lib/get-site-nav.ts`, or links to it stay hidden.
- On `/mission/milburn`, keep the review's recommendations, the government's decisions and our own proposals in separate, labelled sections. Each needs an official source and the date it was last checked.
- Every form uses `components/FormParts.tsx` and `lib/form-guard.ts`, sends through an adapter and `lib/mailer.ts`, and says so while it's in test mode. Tests must never send real email. The Observatory sign-up is separate from enquiries and their marketing permission. The partner application never promises a place: a person reviews it.
- The Youth Index has no results yet. Say so, and show no figures until there are real ones with their question, base, dates and method.
- Every page builds its metadata with `lib/page-metadata.ts`, and needs its own title and description. Its social card is drawn from its headline by `app/social-card`. If the colours or typeface change in `app/globals.css`, change them there too.
- The whole site is kept out of search until launch by a header in `next.config.ts`. Don't use a `noindex` meta tag for this: the tests use that tag to recognise missing pages.
- The site is light-only. Design for 390 and 1440, and test down to 320.
- Target WCAG 2.2 AA. One H1 per page, visible focus, keyboard support, reduced motion respected, no video intro.

## Prismic

- Every CLI command needs `--task-id` (from `npx prismic task-id`, one per request) and `--user-intent`.
- After changing a model, run `npx prismic gen types`, commit the model files, then `npx prismic push`. Never use `--force`.
- Content changes go into a release. Publish only when the user asks, and only after the code it depends on is on `main`.
- Preview links are snapshots: get a new one after each edit.
- Prismic holds editorial content only. Payment, live estimates and customer access must never be switched on by a content edit.
- Products belong to one market. A package (Network Access) can be bought by any market: its Prismic document says which market pages show its price panel, and a price always appears with the way to ask for a tailored one.
- Figures that go out of date go in a market's dated note, with an expiry date. They disappear by themselves after it; without a date they never show.

## Next.js in this project

- Fetch with `"use cache"`, `cacheLife("max")` and `cacheTag(PRISMIC_CACHE_TAG)`, returning `null` for a missing document (see `lib/get-page.ts`). Call `notFound()` outside the cached function.
- `generateStaticParams` must return at least one entry.

## Workflow

- Work on a branch and open a pull request. `main` deploys production; merge only when the user says so.
- Check changes in the browser at 390 and 1440px before calling them done, and say what you checked.
- Commit messages: imperative subject, a body that says why.
- The sister site, Navigate (`213-navigate-2027-website`), shares these conventions. Reuse its patterns, but keep brand, content, Prismic, analytics and secrets separate. Record lessons that apply to both in `docs/setup-notes.md`.
