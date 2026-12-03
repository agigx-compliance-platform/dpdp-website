# AGENTS.md: dpdp-website

Public marketing site for DPDP Consultancy / Consent Cockpit. Next.js 16 App Router, Tailwind with HSL tokens synced from agigx-ui, Framer Motion, React Hook Form + Zod. Port 8000 in development. Production is a static export (`out/`) served by nginx on Cloud Run behind the platform load balancer and Cloud CDN (`Dockerfile`, `deploy/nginx/`), deployed with `scripts/deploy` in `../dpdp-infra`. Netlify (`netlify.toml`) serves the live site until cutover.

The move to Cloud Run is in progress: read `docs/plans/HANDOFF.md` first, then `docs/plans/GCP-HOSTING-PLAN.md`.

## Commands

```bash
npm ci
npm run lint
npm test              # vitest run
npm run build         # static export to out/ (fails without the policies unless ALLOW_MISSING_POLICY=1)
npm run check:export  # checks out/ after a build
npm run test:container  # builds the nginx image and checks it with curl (needs Docker)
npm run audit:prod    # high or critical findings block deploys
```

`npm run sync:tokens` and the `sync:agigx-ui-*` scripts pull design tokens and mockups from `../agigx-ui`; rerun them instead of hand-editing generated files.

## Things to watch

- This is marketing copy: no em or en dashes, ever.
- The contact form posts consent through the platform; check it with `make check-contact-form` in `../dev-orchestration`.
- There are no API routes and no server: anything that needs `next start`, `headers()`, cookies or `cache: 'no-store'` breaks the export. Browser calls go straight to consent with `withCredentials: false`.
- Security headers come from `scripts/site-config.cjs` (CSP, Permissions-Policy, written into nginx) and the load balancer (HSTS and the rest). A new third-party host needs a CSP entry there and a test.

## Conventions shared by all AGIGX repos

- Repos are checked out side by side under one parent folder. Local wiring (Postgres, ports, seed data) lives in `../dev-orchestration` (`make start`); cloud deploys live in `../gcp-deploy` and `../dpdp-infra`.
- Commit messages are one plain sentence that says what changed and why (for example "Return a coded 403 so the dashboard does not treat it as an expired session."). No conventional-commit prefixes.
- Work on a branch and open a PR against `main`. Run the tests listed above and keep them green before pushing.
- Never commit secrets: `.env*`, `credentials.txt`, `token.txt`, service-account keys, real customer data. Stage files by name rather than `git add -A`.
- Customer-facing text (UI, emails, website, PDFs) never uses em dashes or en dashes. Use a period, comma or colon; ranges use a plain hyphen.
- Product names: **Privacy Auto Pilot** (overall), **Consent Cockpit**, **Privacy Runway**, **Cloud Guardrail**, powered by DPDP Consultancy. Backend product codes (`CONSENT_MANAGEMENT`, `INFRA_POSTURE`) and URLs are unchanged on purpose.
