# Consent Cockpit (DPDP website)

DPDP compliance intelligence platform website built with Next.js 16 (static export), Tailwind CSS, and Framer Motion. Aligned with the agigx-ui design system (HSL token-based dark/light themes, glass morphism, gradient accents).

## Tech Stack

- **Framework**: Next.js 16 (App Router, static export served by nginx)
- **Styling**: Tailwind CSS 3.4 with HSL CSS variable design tokens
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod validation
- **UI Primitives**: Radix UI (Accordion, Dialog, Select, Tabs, Toast, Progress)
- **Icons**: Lucide React
- **HTTP**: Axios, calling the consent API directly from the browser

## Getting Started

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open [http://localhost:8000](http://localhost:8000).

## Static assets

### Hero images (`public/images/`)

- `hero-light.png`: full-bleed hero background for **light theme**
- `hero-dark.png`: full-bleed hero background for **dark theme** (default)

The homepage switches images when the user toggles theme. Optional **`NEXT_PUBLIC_HERO_SUBLINE`** in `.env.local` adds a line under the headline.

### CMP screenshots (products & services)

Real UI captures from **Consent Cockpit / CMP** (`consent-management`). Mapped in [`src/lib/agigx-ui-screenshots.ts`](src/lib/agigx-ui-screenshots.ts).

**Unauthenticated (public shell only):**

1. Start the CMP UI dev app: `cd ../agigx-ui && npm run dev` (default [http://127.0.0.1:3000](http://127.0.0.1:3000))
2. One-time Chromium: `cd ../agigx-ui && npx playwright install chromium`
3. From this folder: `npm run capture:agigx-ui`

**Authenticated (full CMP after login)**. Set `AGIGX_UI_LOGIN_EMAIL` and `AGIGX_UI_LOGIN_PASSWORD` in `.env.local` (gitignored), or export them in your shell, or use a local-only `.env.capture.local`. The script loads `/login`, submits the form, then captures routes with your session cookies.

Never commit passwords. Rotate any credential that was pasted into git history or chat.

Output: `public/images/products/agigx-ui/*.png`.

Optional: **`NEXT_PUBLIC_SITE_URL`** (`https://dpdpconsultancy.in`) for sitemap, canonical URLs, Open Graph, and JSON-LD. Also set this in Netlify environment variables for production builds.

## Project Structure

```
src/
  app/                  # Next.js App Router pages
    page.tsx            # Homepage (16 scroll sections)
    services/           # 8 service categories with sub-offerings
    products/           # 6 product showcases
    solutions/          # 7 industry-specific solutions
    questionnaire/      # 10-step assessment wizard
      results/          # Personalized recommendations
    contact/            # Contact form + FAQ
    partnership/        # Partnership models
    about/              # Company info
  components/
    layout/             # Navbar, Footer
    home/               # 16 homepage section components
    questionnaire/      # Wizard, steps, results
    ui/                 # Shared UI components
    providers/          # ThemeProvider
  lib/
    api.ts              # Consent API client
    constants.ts        # All content data (services, products, solutions)
    types.ts            # TypeScript interfaces
    recommendation-logic.ts  # Questionnaire + scan recommendation engine
    questionnaire-schema.ts  # Zod validation schemas
  hooks/                # useTheme, useInView
```

## Theme

Dark mode (default) and light mode via `data-theme` attribute toggle. Design tokens are HSL CSS variables shared with agigx-ui.

## Build settings

The site is a static export (`output: 'export'`): `next build` writes plain files to `out/` and there is no Next.js server in production. The browser calls the platform directly, without cookies. Every value below is inlined at **build time**; a production build stops if one is missing, not https, or points at `localhost`, `127.x` or `*.run.app` (`scripts/site-config.cjs`).

| Variable | Production value (`.env.production`) |
|----------|---------|
| `NEXT_PUBLIC_SITE_URL` | `https://dpdpconsultancy.in` |
| `NEXT_PUBLIC_CONSENT_API_URL` | `https://api.dpdpconsultancy.in/consent` |
| `NEXT_PUBLIC_DSAR_API_URL` | `https://api.dpdpconsultancy.in/dsar` |
| `NEXT_PUBLIC_SDK_BASE_URL` | `https://sdk.dpdpconsultancy.in` |
| `NEXT_PUBLIC_CONSENT_DOMAIN` | `dpdpconsultancy.in` |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | `G-J3K2W552FT` (optional) |

The privacy and cookie policies are fetched from consent during the build and written into the page. A production build fails if either is missing or contains active markup (scripts, event handlers, frames, forms). For a local or test build made before the policies exist, set `ALLOW_MISSING_POLICY=1`.

After `next build`, `npm run check:export` checks `out/`: every sitemap page has a file and the right canonical link, share images exist, the policies have text, and no local or `run.app` URL was inlined.

## Hosting: nginx on Cloud Run

`Dockerfile` builds the export and serves it with `nginx-unprivileged` on port 8080 (`deploy/nginx/default.conf`). The production service sits behind the platform load balancer with Cloud CDN; the infrastructure is in `../dpdp-infra`. nginx sends the Content Security Policy and Permissions-Policy (generated from the build settings by `scripts/write-nginx-headers.mjs`); the load balancer adds HSTS, `nosniff`, `Referrer-Policy` and `X-Frame-Options`.

Build, run and test the image locally:

```bash
npm run test:container                       # builds the image, runs it, checks about 55 behaviours with curl
docker build -t dpdp-website --build-arg ALLOW_MISSING_POLICY=1 .
docker run --rm -p 127.0.0.1:8080:8080 dpdp-website
```

`scripts/test-container.sh` takes `PLATFORM=linux/amd64` (the Cloud Run architecture), `PORT`, `IMAGE` and `SKIP_BUILD=1`. It checks every sitemap page, cache headers, the CSP, redirects (including open-redirect attempts), 404s, compression and video range requests.

Production builds and deploys go through `scripts/deploy` in `../dpdp-infra`, never by hand.

Until cutover, the live site is still on Netlify (`netlify.toml`), built from the commit before the static export. Netlify auto-publishing is locked before this change reaches `main`; see `docs/plans/GCP-HOSTING-PLAN.md`.

## Consent Cockpit SDK + Google Analytics

The marketing site embeds **Consent Cockpit** (`agigx.js`) and loads **GA4 only after analytics consent** (`data-cookie-category="analytics"`).

### Platform setup (agigx-ui, before first deploy)

1. Register domain **`dpdpconsultancy.in`** in Consent Management.
2. Deploy an **active opt-in banner** with an **analytics** category.
3. Confirm the SDK is reachable: `{NEXT_PUBLIC_SDK_BASE_URL}/api/v1/sdk/agigx.js`

### Verify after a deploy

1. Open the site in **incognito**: consent banner should appear.
2. **Before** accepting analytics - Network tab should show **no** `googletagmanager.com` requests.
3. **Accept analytics**: GA requests should fire.
4. Check **GA4 → Reports → Realtime** for your visit.
