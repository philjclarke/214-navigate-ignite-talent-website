# Ignite Talent website

Commercial site for Ignite Talent (Powered by Navigate). Next.js 16, Prismic and Vercel.

## Run locally

```bash
npm install
npm run dev
```

The dev server runs on [http://localhost:3002](http://localhost:3002), the port the Prismic preview and slice simulator are configured for. Ports 3000 and 3001 are used by other local projects.

## Checks

```bash
npm run lint
npx tsc --noEmit
npm run test:e2e
```

The browser tests build the site, serve it on port 3102 and check the pages listed in `e2e/routes.ts` for layout and accessibility. First run: `npx playwright install chromium`. GitHub runs the same checks on every pull request.

## Services

- **Prismic:** repository `ignite-talent`, master locale English (UK). Models live in `customtypes/` and `slices/`; push changes with `npx prismic push`.
- **Vercel:** project `214-navigate-ignite-talent-website` in the `philloopdesignos-projects` team. Deploys from `main`. Deployment protection is on.
- **Publishing:** a Prismic webhook calls `/api/revalidate` on production when documents are published or unpublished. It needs `PRISMIC_WEBHOOK_SECRET` set in Vercel.
- **Resend:** emails the forms to the team once its settings are in Vercel. Until then the forms are in test mode. See "Sending the forms by email" in the setup notes.

See [docs/setup-notes.md](docs/setup-notes.md) for how this was set up and the problems we hit along the way.
