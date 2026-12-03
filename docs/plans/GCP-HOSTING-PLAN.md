# Plan: build dpdpconsultancy.in for nginx on Cloud Run

Status: **approved on 2026-12-03 with Q1 to Q4 answered (section 10). Implementation in progress.**
Branch: `gcp-static-hosting` in `dpdp-website`, cut from `main` at `2999999` on 2026-12-03.
Continuity notes: [HANDOFF.md](HANDOFF.md). Update both files as work moves on.

## 1. The answer first

The site becomes a **static export served by nginx on Cloud Run**, behind the existing global load balancer, with **Cloud CDN** in front and **one instance always running**. All backend calls go **from the visitor's browser straight to `https://api.dpdpconsultancy.in/consent`**, with no cookies. There is no Next.js server in production. This was decided on 2026-12-03.

This plan covers **step 3, Build the site**. It produces three pull requests:

| PR | Repo and branch | What it does | Can it change the live site? |
|---|---|---|---|
| **PR 1** | `dpdp-website`, new branch `website-dependency-upgrades` | Security upgrades: Next.js, `follow-redirects`, `zod` | Yes, on merge, through Netlify. It's safe to ship early, and today's build needs it (finding F2) |
| **PR 2** | `dpdp-website`, this branch | Static export, browser-direct consent calls, nginx image, build checks, tests | **Not until merged.** Merge waits for step 5 (section 9) |
| **PR 3** | `dpdp-infra`, new branch `website-on-cloud-run` | Cloud Run service, CDN backend, apex certificate, host rules and redirects, deploy CLI entry | No. `terraform plan` only. Apply needs your go-ahead |

In this step, nothing is deployed, applied or changed in DNS. The mail records (MX, SPF, DKIM, DMARC) are never touched.

## 2. Where this step sits

| Step | State on 2026-12-03 |
|---|---|
| 1. Fix consent | **Done** (user confirmed on 2026-12-03). [consent-management-service#95](https://github.com/agigx-compliance-platform/consent-management-service/pull/95) has the scanner SSRF, CORS and form-limit fixes; [agigx-sdk#17](https://github.com/agigx-compliance-platform/agigx-sdk/pull/17) fixes telemetry |
| 2. Set up prod | Later. Register `dpdpconsultancy.in`, its banner, the contact form consent and both policies in prod consent |
| **3. Build the site** | **This plan** |
| 4. Test on `web.dpdpconsultancy.in` | After steps 2 and 3. Every form, scan, PDF, email, banner and rights request runs with approved test data |
| 5. Cut over | Apex and `www` records only. Netlify stays as the rollback for 14 days |

**Dependency to know about:** the prod image can't be built until step 2 adds the policies, because the build will refuse to ship empty policy pages (F3). Development and local tests don't need step 2.

## 3. Findings that shape the plan

I checked these on `main` at `2999999` on 2026-12-03. Where a finding comes from a scratch build, the build was a copy in a temporary folder, not this repo.

| # | Finding | Evidence | Effect on the plan |
|---|---|---|---|
| F1 | All 34 routes prerender as static files once the 4 API routes are removed and `robots`, `sitemap` and the 7 `opengraph-image` routes are marked `force-static` | Scratch `next build` with `output: 'export'` | Static export works without redesign |
| F2 | `next build` on Next 16.4.2 prerenders everything, then **exits with code 1** because Next refuses a version with a known advisory | Scratch build log (`SecurityFatalError`) | A Docker build would fail. Upgrading Next comes first (PR 1). I didn't run the upgrade command the build printed |
| F3 | Prod consent has no policies for `dpdpconsultancy.in` yet. The export **silently shipped loading placeholders** on `/privacy-policy` and `/cookie-policy` | `out/privacy-policy.html` holds only the skeleton markup | The build must fail when policy text is missing (Phase 2.6) |
| F4 | Policy HTML is inserted with `dangerouslySetInnerHTML`. `extractPolicyBody` removes `<script>` tags only, not event attributes or `javascript:` links | [sdk-policy.ts](../../src/lib/sdk-policy.ts), [EmbeddedPolicyView.tsx](../../src/components/consent/EmbeddedPolicyView.tsx) | The build rejects unsafe policy markup (Phase 2.6). The SDK's `embed-policy.js` inserts the same HTML in the browser; whether it sanitizes is **unverified** |
| F5 | Four server routes: `/api/config`, `/api/health`, `/api/privacy-pitstop/analyze`, `/api/privacy-pitstop/leaderboard`. The last two only pass calls on to consent | `src/app/api/**` | Removed. The browser calls consent directly (Phase 2.2) |
| F6 | `/privacy-pitstop` and `/privacy-exposed` are the **same 1,081-line page** apart from names. Only `/privacy-exposed` is in the sitemap and has metadata. Both answer 200 on the live site | `diff` of the two files, live check | Decided (Q1): `/privacy-pitstop` is removed completely and answers 404 |
| F7 | The questionnaire "prewarm" calls `/actuator/health` on the consent URL. The load balancer answers **403** to `/consent/actuator/**`, and prod consent keeps one instance running | [consent-api-prewarm.ts](../../src/lib/consent-api-prewarm.ts), `dpdp-infra/modules/edge/variables.tf` | Removed |
| F8 | Dead or wrong URLs are committed: `PROD_FALLBACK` and `.env.production` use the retired `consent-management-service-ywx2kc3tdq-ma.a.run.app`, and `.env.production` sets `NEXT_PUBLIC_SDK_BASE_URL=http://localhost:5001` | [consent-api-url.ts](../../src/lib/consent-api-url.ts), `.env.production` | Fallbacks are removed; a production build fails on a missing, `localhost` or `run.app` URL (Phase 2.7) |
| F9 | The live site runs on Netlify against the **legacy** backend (`...gxktkqs32a...` hosts in its CSP header). Its Google Analytics ID is `G-J3K2W552FT`; the `netlify.toml` comment says `G-S52KHLM8Q0` | Live response headers and JS bundle | The image uses the live ID unless you say otherwise (Q2) |
| F10 | Live headers: HSTS 2 years with `includeSubDomains`, CSP with broad `https:` sources, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`. `/about/` answers 308 to `/about`; `/about.html` answers 404 | Live checks | nginx keeps the same URL behaviour; CSP gets named hosts (section 5.4) |
| F11 | With `output: 'export'`, `headers()` in `next.config.js` is ignored (build warning) | Scratch build log | Headers move to nginx and the load balancer (section 5.3) |
| F12 | The export is 34 MB. `public/` has a **7.2 MB demo video** (`preload="metadata"`) and PNG screenshots up to **1.5 MB** shown with `<img loading="lazy">`. `next/image` is used only for logos | `du`, source | nginx must support range requests for video. Image sizes get a measured performance pass (Phase 4) |
| F13 | Fonts come from `next/font/google`, which downloads them at build time and serves them from the site | [layout.tsx](../../src/app/layout.tsx) | No font requests to Google at runtime. The Docker build needs internet access |
| F14 | The load balancer's wildcard certificate covers `*.dpdpconsultancy.in`, **not the apex**. Changing that certificate's domain list would replace it for every host. The DNS authorization for the domain already exists | `dpdp-infra/modules/edge/main.tf` | Add a **separate** apex certificate and map entry; never edit the wildcard one |
| F15 | The load balancer sends requests for unknown hosts to `agigx-ui` (`default_service`) | Same file | The apex and `www` need explicit host rules |
| F16 | The Cloud Run module fixes the startup probe period at 10 s and always attaches VPC egress. The org policy allows only `private-ranges-only` egress | `modules/cloud-run-service/main.tf`, `org/org_policies.tf` | Add a probe-period setting. Try running the website **without** VPC access (Phase 0.1) |
| F17 | Frontend runtime identities are created in `envs/prod/platform/main.tf` (`run-ui`, `run-backoffice`, `run-sdk`) | Line 114 | Add `run-website` there, with no roles |
| F18 | The deploy CLI lists services in `scripts/deploy_cli/config.py`, and its tests check that list against `build-push.sh` and `image_tags` | `config.py`, `tests/deploy/` | Website entry added in all three places, with tests |
| F19 | Outside hosts the pages load from: `sdk.dpdpconsultancy.in` (`agigx.js`, `embed-policy.js`), `api.dpdpconsultancy.in` (consent and DSAR) and, after analytics consent only, Google Tag Manager and Google Analytics. Other `https://` strings in the source are links or sample text | `grep` of `src/` | These are the CSP's named hosts |

## 4. Scope

**In this step:** the website code changes, the nginx image, the build checks and tests, and the Terraform and deploy CLI changes up to a reviewed `terraform plan`.

**Not in this step:** registering the site in prod consent (step 2), deploying anything, adding the `web.` DNS record, testing with real forms (step 4), cutover, making the repo private, the scan job identity, and the consent and SDK fixes (step 1).

## 5. Target design

### 5.1 Request paths

```
Visitor ──HTTPS──> global load balancer (34.160.151.138)
   dpdpconsultancy.in        ──> Cloud CDN ──> bes-website ──> Cloud Run "dpdp-website" (nginx, static files)
   www.dpdpconsultancy.in    ──> 301 to https://dpdpconsultancy.in, same path and query
   web.dpdpconsultancy.in    ──> same backend, marked noindex (test host for step 4, removed after cutover)
   app., admin., api., sdk., privacy.   unchanged

Browser JavaScript (no cookies sent):
   https://api.dpdpconsultancy.in/consent/api/v1/sdk/website/...   forms, scans, reports, leaderboard
   https://sdk.dpdpconsultancy.in/api/v1/sdk/agigx.js               banner, policy links, rights, form consent
   https://api.dpdpconsultancy.in/dsar/...                          rights requests (through the SDK)
```

Consent sees each visitor's own IP through the load balancer (`AGIGX_CLIENT_IP_TRUSTED_HOPS=1`), so the scan limit of 3 per hour applies per visitor, not to everyone at once. After consent PR #95, the `/api/v1/sdk/**` paths allow any origin **without** credentials, which is what the website needs.

### 5.2 Caching

nginx sets `Cache-Control`; Cloud CDN follows it (`cache_mode = USE_ORIGIN_HEADERS`).

| What | `Cache-Control` from nginx | Effect |
|---|---|---|
| Pages (`.html`) and their navigation data (`.txt`) | `public, max-age=0, s-maxage=300` | CDN keeps 5 minutes; browsers check every time |
| `/_next/static/**` (hashed names) | `public, max-age=31536000, immutable` | Cached for a year |
| Images, video, favicon, Open Graph images | `public, max-age=3600, s-maxage=86400` | Browsers 1 hour, CDN 1 day; cleared on deploy |
| `robots.txt`, `sitemap.xml`, `llms.txt`, `BingSiteAuth.xml` | Same as pages | 5 minutes at the CDN |
| 404 page | `public, max-age=0, s-maxage=60` | Absorbs scanners for 1 minute |
| Redirects (301, 308) | `no-store` | Never cached, because the cache key ignores the query |
| `/healthz` | `no-store` | Never cached or logged |

CDN cache key: host and protocol, **without the query string**. No page's content depends on the query (`?q=` on `/privacy-exposed` is read in the browser), and Next.js adds a changing `_rsc` value to navigation requests that would otherwise split the cache. Every deploy and rollback clears the CDN cache for `/*`.

### 5.3 Security headers, in two places only

| Set by | Headers | Why there |
|---|---|---|
| Load balancer (`bes-website`, existing shared list) | `Strict-Transport-Security: max-age=31536000; includeSubDomains`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY` | Same as every other host |
| nginx (generated at build time from the build settings) | `Content-Security-Policy`, `Permissions-Policy`, `X-Robots-Tag: noindex` on `web.` only, `Cache-Control` | Site-specific; tested locally with the image |

The `headers()` block in `next.config.js` is removed. **One visible change:** HSTS drops from 2 years (Netlify today) to the platform's 1 year. Browsers keep the most recent value, so this is safe. A test checks that no header is sent twice.

### 5.4 Content Security Policy (starting point)

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://sdk.dpdpconsultancy.in https://www.googletagmanager.com;
style-src 'self' 'unsafe-inline' https://sdk.dpdpconsultancy.in;
img-src 'self' data: blob: https://sdk.dpdpconsultancy.in https://*.google-analytics.com https://*.googletagmanager.com;
font-src 'self' data:;
connect-src 'self' https://api.dpdpconsultancy.in https://sdk.dpdpconsultancy.in https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com;
media-src 'self';
frame-src 'self' https://sdk.dpdpconsultancy.in;
frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self';
upgrade-insecure-requests
```

- The Google hosts follow Google's published CSP guidance for GA4. **Unverified**; I'll check the current guide in Phase 0.
- The SDK's needs (styles, frames, images) come from the browser test in Phase 3: zero CSP violations across all pages, the banner, both policies, the rights modals and the forms. Hosts are added only when that test shows they're needed.
- `'unsafe-inline'` for scripts stays. Each exported page carries about 50 inline scripts (the homepage has 52), so a hash-based policy is a separate, later piece of work.

### 5.5 nginx behaviour

| Request | Answer | Same as Netlify today? |
|---|---|---|
| `/about` | `about.html`, 200 | Yes |
| `/about/` | 308 to `/about`, query kept, relative `Location` (so `//evil.example/` can't become an open redirect) | Yes (Netlify sends an absolute `Location`) |
| `/about.html` | 404 | Yes |
| `/privacy-pitstop` | 404 (page removed, Q1) | No; today it's a second copy |
| Unknown path | `404.html` with status 404 | Yes |
| `/opengraph-image` and the 6 page-level ones | `image/png` | Yes |
| `/api/health` | 404 | No; Cloud Run checks use `/healthz` instead |
| Video | Range requests answered with 206 | Needed for seeking |
| Methods other than GET and HEAD | 405 | Stricter |

Also: listens on 8080, runs as a non-root user, `server_tokens off`, no directory listings, gzip for text types.

### 5.6 Cloud Run service

| Setting | Value | Reason |
|---|---|---|
| Name and image | `dpdp-website`, `asia-south1-docker.pkg.dev/dpdp-prod-7d6c/agigx/dpdp-website:<version>` | Same registry and version rule as the other services |
| CPU and memory | 1 vCPU, 512 MiB | Cost estimate basis (about ₹940 of the ₹1,000 a month is this always-on instance) |
| Instances | min 1, max 4 | No cold start for the first visitor after a quiet spell |
| Startup probe | HTTP `/healthz`, every 1 s | The 10 s default made `agigx-sdk` (also nginx) take about 10.5 s at p95 |
| Ingress | Internal and load balancer only (module default) | Same as every service |
| Identity | New `run-website` with **no roles** | nginx needs no Google API access |
| VPC | **None**, if the org policy allows it (Phase 0.1). Otherwise private-ranges-only with a tagged firewall rule that denies all VPC egress | nginx makes no outbound calls. Without VPC access a broken container can't reach internal services |
| Secrets and env | None | Everything is in the static files |

## 6. Work plan

Tick the boxes as work lands. Each phase ends green before the next starts.

### Phase 0: confirm what isn't verified yet (reading only)

- [x] 0.1 Whether `run.allowedVPCEgress` (allowed value `private-ranges-only`) accepts a Cloud Run service with no VPC access at all. Decides the VPC row in section 5.6.
- [x] 0.2 The current stable nginx release and the matching `nginxinc/nginx-unprivileged` Alpine tag, to pin by digest.
- [x] 0.3 The first Next.js release that clears the advisories `next build` and `npm audit` report, and what the `zod` advisory requires (a 3.x patch or version 4).
- [x] 0.4 Google's current CSP host list for GA4.
- [x] 0.5 Cloud CDN details for the Terraform: cache key settings, `serve_while_stale`, negative caching, byte-range caching of the video, and the exact cache-invalidation command and permission.
- [x] 0.6 How `embed-policy.js` in `agigx-sdk` inserts policy HTML (does it sanitize?).

Done when each item has an answer with a source link, recorded in HANDOFF.md.

### Phase 1: security upgrades (PR 1, branch `website-dependency-upgrades` from `main`)

- [x] 1.1 Upgrade `next` and `eslint-config-next` to the patched release from 0.3.
- [x] 1.2 Clear the `follow-redirects` advisory (comes through `axios`).
- [x] 1.3 Clear the `zod` advisory. If that needs `zod` 4, upgrade `@hookform/resolvers` with it and update the questionnaire and contact form schemas.
- [x] 1.4 `npm ci && npm run lint && npm test && npm run build` pass, and `npm audit --omit=dev` shows no high or critical issues.

Done when PR 1 is open with the results. It can merge to `main` on its own and ship through Netlify; please check its Netlify preview before merging.

### Phase 2: static export and direct consent calls (PR 2, this branch, after PR 1 is merged and rebased)

- [x] 2.1 `next.config.js`: `output: 'export'`, `images: { unoptimized: true }`, remove `headers()` and the CSP code (moved to the nginx header generator, 3.2).
- [x] 2.2 Delete `src/app/api/**` (4 routes).
- [x] 2.3 `src/lib/consent-api-url.ts`: one build-time constant from `NEXT_PUBLIC_CONSENT_API_URL` (dev default `http://localhost:8084`). Remove `/api/config`, `window.__RUNTIME_CONFIG__`, `CONSENT_API_URL` and the retired `run.app` fallback. Remove the runtime-config inline script from `src/app/layout.tsx`. **Outcome:** Done as `src/lib/site-endpoints.ts` (all build-time URLs in one place); `consent-api-url.ts` is deleted.
- [x] 2.4 `src/lib/api.ts`: set `withCredentials: false` explicitly. Add `startPitstopScan(domain)` and `loadPitstopLeaderboard(limit)` that unwrap consent's `{ data }` envelope, and a `consentErrorMessage(err)` that shows consent's own message, with plain fallbacks for 429 (scan limit reached), timeouts and network errors. No dashes in the wording.
- [x] 2.5 `src/app/privacy-exposed/page.tsx`: replace the 3 `fetch('/api/privacy-pitstop/...')` calls with 2.4. Run `assertPublicScanTarget` in the browser before calling, as the removed route did (consent still makes the real check). Delete `src/app/privacy-pitstop/` and any links to it (Q1).
- [x] 2.6 Policies: `fetchSdkPolicyHtml` runs once at build. In a production build it **fails** when the policy is missing, empty or unreachable, unless `ALLOW_MISSING_POLICY=1` is set (local and test builds only), and it **fails** on unsafe markup: `<script`, `<iframe`, `on*=` attributes, `javascript:` URLs. Remove `next: { revalidate }`. **Outcome:** `next: { revalidate: 60 }` stays: a static export needs a cache setting, and `no-store` would make the page dynamic. Docker builds start with an empty cache.
- [x] 2.7 Build settings: a production build fails if `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONSENT_API_URL`, `NEXT_PUBLIC_SDK_BASE_URL`, `NEXT_PUBLIC_DSAR_API_URL` or `NEXT_PUBLIC_CONSENT_DOMAIN` is missing or points to `localhost` or `run.app`. Fix `.env.production` and `.env.local.example` to the `api.` and `sdk.` URLs.
- [x] 2.8 Delete `src/lib/consent-api-prewarm.ts` and its 3 calls in `QuestionnaireModal.tsx` and `QuestionnaireWizard.tsx`.
- [x] 2.9 Add `export const dynamic = 'force-static'` to `robots.ts`, `sitemap.ts` and the 7 `opengraph-image.tsx` files.
- [x] 2.10 Unit tests (vitest): consent URL rules; pitstop start (success, 429 message, network error, blocked host never calls consent); leaderboard unwrap; policy check (missing, empty, unsafe, allowed override only outside production).

Done when lint, tests and `npm run build` pass with prod settings, apart from the policy gate, which passes only after step 2 or with `ALLOW_MISSING_POLICY=1`.

### Phase 3: nginx image and checks (PR 2)

- [x] 3.1 `Dockerfile`, multi-stage: `node:24-alpine` build stage (`npm ci`, build settings as build arguments, `npm run build`, export check), then the pinned `nginx-unprivileged` image with `out/` and the config. Add `.dockerignore` (`node_modules`, `.next`, `out`, `.env*.local`, `.git`).
- [x] 3.2 `deploy/nginx/default.conf` with the behaviour in 5.5 and the caching in 5.2. `scripts/write-nginx-headers.mjs` generates the header file (CSP from the same build settings) so local builds against `localhost` also work. nginx doesn't pass `add_header` into a location that sets its own, so every such location includes the header file; a test covers each response type.
- [x] 3.3 `scripts/check-export.mjs`, run in the Docker build after `next build`. It fails when: a sitemap URL has no file in `out/`; a page lacks a canonical link to `NEXT_PUBLIC_SITE_URL`; `localhost` or `run.app` appears anywhere in `out/`; `robots.txt`, `sitemap.xml`, `llms.txt`, `BingSiteAuth.xml`, `404.html` or the Open Graph images are missing; a policy page still has the loading placeholder. Tested with vitest fixtures.
- [x] 3.4 `scripts/test-container.sh`: builds the image, runs it, and checks with `curl`: every sitemap URL returns 200; the redirects, 404, `/healthz` and methods in 5.5; content types; `Cache-Control` per row of 5.2; CSP present with only named hosts; no duplicate headers; `//evil.example/` gives a relative `Location`; the video returns 206 for a range; gzip works; no nginx version is shown.
- [x] 3.5 Browser check of the local container (built-in browser): every sitemap page renders with no console errors and **no CSP violations**; client-side navigation between pages works; theme toggle; video plays and seeks; the leaderboard loads from prod consent (read only). **No form submissions or scans against prod** in this step, because they create prod records; those wait for step 4 and approved test data. **Outcome:** Results in HANDOFF.md (progress log).
- [x] 3.6 Update `README.md` (build, run and test the image; remove the Netlify instructions once cutover is done) and `AGENTS.md` (deploy target, `npm run test:container`).

Done when PR 2 is open as a draft with lint, unit tests, the export check, the container test and the browser check all passing.

### Phase 4: performance pass (PR 2)

- [x] 4.1 Lighthouse (mobile) on the local container and on the live Netlify site for `/`, `/products`, `/privacy-exposed`, `/what-is-dpdp` and `/contact`. Record scores and LCP in HANDOFF.md.
- [x] 4.2 Only if a page's LCP element is one of the large PNGs: convert images over 300 KB that appear on sitemap pages to WebP, keeping the same dimensions. **Outcome:** Not needed: the LCP element is text on every measured page, except the small SVG logo on the local home page; never a PNG (HANDOFF.md, Measurements).

Done when no page is slower than on Netlify. **Status:** not met in the local run (simulated LCP slower on 3 of 5 pages); re-measured on `web.` in step 4 (HANDOFF.md, Measurements). The India TTFB targets (p95 under 300 ms cached, under 800 ms uncached) are measured in step 4, from India.

### Phase 5: infrastructure (PR 3, `dpdp-infra` branch `website-on-cloud-run`, in a separate worktree)

- [x] 5.1 `envs/prod/platform/main.tf`: add `website = "run-website"` to the frontend service accounts. No roles.
- [x] 5.2 `modules/cloud-run-service`: add `startup_probe_period_seconds` (default 10, so other services don't change). If 0.1 allows it, let `network` and `subnetwork` be null, with no VPC access when they are. **Outcome:** 0.1 says VPC access is required, so VPC access stays; the module gets `network_tags` instead, and a logged firewall rule denies all egress for `run-website`.
- [x] 5.3 `envs/prod/services`: add `website` to `names`, `services` (section 5.6 values), the `image_tags` check and `terraform.tfvars`; port 8080.
- [x] 5.4 `modules/edge`: add a `website` backend with Cloud CDN (5.2); add `site`, `www` and `web` hosts and a `website` service; add the **separate** apex certificate and its map entry (F14); host rules for apex and `web.` to the website, and `www.` to a 301 to the apex, keeping the path and query. `envs/prod/edge/main.tf` passes the new values.
- [x] 5.5 Deploy CLI: a `website` entry in `scripts/deploy_cli/config.py` (tests `npm ci && npm run lint && npm test` on `node:24-alpine`, smoke test `https://web.dpdpconsultancy.in/` returns 200 until cutover), `FRONTENDS` and `FRONTEND_CALLS` (`consent`, `dsar`, `sdk`); the `website` case and build arguments in `scripts/build-push.sh`, including the analytics ID (Q2); a CDN cache clear after every website deploy and rollback; tests in `tests/deploy/`; `docs/DEPLOY-CHEATSHEET.md` and `docs/DEPLOY-PROD.md`.
- [x] 5.6 `python3 -I tests/deploy/run.py`, `terraform fmt -check -recursive`, `terraform validate` for each changed layer.
- [ ] 5.7 `terraform plan` for platform, services and edge, run only with your approval. Expected: only additions, plus an in-place update of the URL map, certificate map and module defaults. **Stop if the plan replaces or deletes anything that exists**, especially the wildcard certificate, the address or the forwarding rules.

Done when PR 3 is open as a draft with the tests and the reviewed plans. Nothing is applied.

## 7. Security checklist for this step

- [x] No Next.js or Node.js server in production; the nginx image is non-root and pinned by digest.
- [x] The website never sends cookies to consent (`withCredentials: false`; a unit test checks it).
- [x] CSP lists named hosts only, with no `https:` wildcard; the browser check shows zero violations.
- [x] Policy HTML is checked for unsafe markup at build time.
- [x] Runtime identity has no roles, no secrets and, if allowed, no VPC access. **Outcome:** no roles and no secrets; VPC access is required by org policy, so all VPC egress is denied for its tag.
- [x] The trailing-slash redirect can't be used as an open redirect.
- [x] `npm audit --omit=dev` shows no high or critical issues. I propose adding it to the website's deploy test command so a new advisory blocks a deploy; say if you'd rather it only warn. **Outcome:** added to the website's deploy test command (Q4).
- [ ] Not in this step, but required before cutover: consent PR #95 and agigx-sdk#17 deployed, the scan job's low-privilege identity, and `gitleaks` on the repo history before it goes private.

## 8. Risks

| Risk | Effect | Mitigation |
|---|---|---|
| Open tabs after a deploy ask for files that no longer exist | A navigation does a full page load or fails | Test in step 4. If it fails, keep the previous release's `_next/static` files in the new image |
| CSP blocks something the SDK loads | Banner, policies or rights modals break | Phase 3.5 browser check; step 4 repeats it on `web.` |
| The SDK checks that the page host matches `dpdpconsultancy.in` | The banner may not show on `web.` | Check in step 4; if so, test on the apex during cutover with Netlify as the fallback |
| Policies change after a deploy | Crawlers see old text until the next build (the SDK shows the current text in the browser) | Rebuild after each policy edit; noted in the deploy docs |
| `next build` needs Google Fonts and the npm registry | A build fails during an outage | Retry; nothing live is affected |

## 9. Merge and rollback rules

- PR 2 doesn't merge until **all** of these are true: the GCP site has passed step 4; Netlify has been rebuilt from the old `main` against the tested prod backend (so a rollback doesn't send data to the legacy project); and Netlify auto-publishing is **locked**. Otherwise the merge would make Netlify build the static export with its Next.js plugin and break the live site.
- Nothing in this step changes the live site, so there's nothing to roll back. If a Terraform plan touches existing resources unexpectedly, stop and fix the code.
- `netlify.toml` is deleted only after the 14-day rollback window following cutover.

## 10. Questions for you

Answered by the user on 2026-12-03.

| # | Question | Answer |
|---|---|---|
| Q1 | What happens to `/privacy-pitstop`? | **Remove it completely** (no redirect; it answers 404) |
| Q2 | Which analytics ID? | **The live `G-J3K2W552FT`**, as it is. It will change after the migration |
| Q3 | Ship the security upgrades as their own PR first (PR 1)? | **Yes** |
| Q4 | Make a high or critical `npm audit` result block website deploys? | **Yes** |
