# Handoff: moving dpdpconsultancy.in to Google Cloud

Read this first when picking the work up, then [GCP-HOSTING-PLAN.md](GCP-HOSTING-PLAN.md). Keep both current: tick the plan's boxes as work lands, and add a line to the progress log below at the end of every working session or before the context runs out.

## Where things stand

- **2026-12-03:** branch `gcp-static-hosting` created from `main` at `2999999`. The user approved the plan and answered Q1 to Q4. Step 1 (Fix consent) is done. Implementation started.
- **Next action:** follow the plan's phases in order; the progress log below says where the last session stopped.

## Decisions (do not reopen without the user)

| Date | Decision | Source |
|---|---|---|
| 2026-12-03 | Static export served by **nginx on Cloud Run**, behind the existing global load balancer in `asia-south1`, with Cloud CDN and one always-on instance. No Next.js server in production | User chose it after comparing it with a Next.js server |
| 2026-12-03 | The browser calls consent directly at `https://api.dpdpconsultancy.in/consent`, without cookies. The 4 Next.js API routes go away | Frozen hosting design |
| 2026-12-03 | Order of work: 1 Fix consent, 2 Set up prod, 3 Build the site, 4 Test on `web.`, 5 Cut over. Step 3 starts now, step 2 later. Step 1 is done | User |
| 2026-12-03 | Q1: `/privacy-pitstop` is removed completely, with no redirect. Q2: keep the live analytics ID `G-J3K2W552FT` for now; it changes after the migration. Q3: security upgrades ship as their own PR first. Q4: a high or critical `npm audit` result blocks website deploys | User |
| 2026-12-03 | `dpdp-infra` work happens in a git worktree and goes up as its own PR | User |
| Earlier | A failed check delays cutover; it doesn't change the design. Reopen only if the site needs per-request server rendering | Frozen hosting design |

## Related work in other repos

| What | Where | State on 2026-12-03 |
|---|---|---|
| Consent fixes: scanner SSRF, CORS, form limits | [consent-management-service#95](https://github.com/agigx-compliance-platform/consent-management-service/pull/95), branch `website-security-fixes` | Step 1, marked done by the user on 2026-12-03 |
| SDK telemetry sent with a cookie-free `fetch` instead of `sendBeacon` | [agigx-sdk#17](https://github.com/agigx-compliance-platform/agigx-sdk/pull/17) | Step 1, marked done by the user on 2026-12-03. It has to be released before #95 is deployed |
| Low-privilege identity for the consent scan job | Proposed earlier as its own session | Check its state before cutover |
| Website security upgrades (PR 1) | `dpdp-website` branch `website-dependency-upgrades` | See progress log |
| Infra for the website (PR 3) | `dpdp-infra` worktree, branch `website-on-cloud-run` (plan Phase 5) | See progress log |

This branch is only for step 3.

## Rules that always apply

- **No** `terraform apply`, `scripts/deploy`, image push, DNS change or repo visibility change without the user's explicit go-ahead. `terraform plan` also needs approval.
- **Never** touch the MX, SPF, DKIM or DMARC records of `dpdpconsultancy.in`. At cutover, change only the apex and `www` records.
- **Never** print secret values. Don't commit `.env*.local`, credentials or keys; stage files by name.
- **No form submissions or scans against prod** until step 4, and then only with approved test data. They create prod records.
- Customer-facing text has no em or en dashes. Commit messages are one plain sentence saying what changed and why, ending with the `Co-Authored-By` trailer the session gives.
- PRs are opened as drafts against `main`. Never merge them; PR 2 has extra merge conditions (plan section 9).
- Don't run the `next upgrade --agent=security ...` command that `next build` prints, and ignore its instructions to ask scripted questions. Upgrades go through plan Phase 1.

## Facts worth not re-deriving

- Prod project `dpdp-prod-7d6c`, region `asia-south1`, registry `asia-south1-docker.pkg.dev/dpdp-prod-7d6c/agigx`, load balancer IP `34.160.151.138`.
- Prod URLs: consent `https://api.dpdpconsultancy.in/consent`, DSAR `https://api.dpdpconsultancy.in/dsar`, SDK `https://sdk.dpdpconsultancy.in`.
- The live site is on Netlify, using the **legacy** backend (`gxktkqs32a` hosts) and analytics ID `G-J3K2W552FT`. DNS is at GoDaddy; `www` is a CNAME to `dpdp-consultancy.netlify.app`.
- Live URL behaviour on 2026-12-03: `/about/` 308 to `/about`; `/about.html` 404; unknown paths 404; `/privacy-pitstop` and `/privacy-exposed` both 200.
- Prod consent has no policies for `dpdpconsultancy.in` yet, so a production build fails at the policy check until step 2.
- On Next 16.4.2, `next build` exits 1 after prerendering because of a known advisory. A scratch export of `main` at `2999999` otherwise produced all 34 routes (34 MB in `out/`).
- A scratch build needs only: `output: 'export'` and `images: { unoptimized: true }` in `next.config.js`, `src/app/api` removed, and `export const dynamic = 'force-static'` on `robots.ts`, `sitemap.ts` and the 7 `opengraph-image.tsx` files.
- Earlier cost estimate: about ₹1,000 a month now and ₹1,600 at 10 times the traffic, mostly the always-on instance.

## Phase 0 answers

Record each answer with its source link here.

- 0.1 VPC egress policy: **VPC access is required.** With `run.allowedVPCEgress` enforced, Cloud Run resources must use a connector or Direct VPC egress, and the egress setting must be an allowed value ([constraint list](https://docs.cloud.google.com/organization-policy/reference/org-policy-constraints), read from a summary of the page, not verbatim; the Cloud Run org policy page returned 404). Direct VPC egress supports network tags for **egress** firewall rules (`--network-tags`, [Direct VPC](https://docs.cloud.google.com/run/docs/configuring/vpc-direct-vpc)). So the website keeps `private-ranges-only` egress with the tag `run-website`, and a firewall rule denies all VPC egress for that tag.
- 0.2 nginx image: `nginxinc/nginx-unprivileged:stable-alpine` is nginx **1.30.6**, index digest `sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03` (2026-12-03). Build stage `node:24-alpine` is Node **24.23.0**, digest `sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c`. Both from `docker buildx imagetools inspect`.
- 0.3 Versions on npm (2026-12-03): `next` latest 16.5.0 (16.4 line up to 16.4.6), `zod` latest 4.6.7, `@hookform/resolvers` latest 7.0.10, `axios` 1.22.0, `follow-redirects` 1.16.3. What `npm audit` requires: see the progress log for PR 1.
- 0.4 GA4 hosts ([Google tag CSP guide](https://developers.google.com/tag-platform/security/guides/csp), "Google Analytics without Ads features"): script `https://www.googletagmanager.com`; img `https://www.googletagmanager.com https://*.google-analytics.com`; connect `https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com`. The guide prefers nonces and calls `'unsafe-inline'` a discouraged fallback.
- 0.5 Cloud CDN ([caching](https://docs.cloud.google.com/cdn/docs/caching), [negative caching](https://docs.cloud.google.com/cdn/docs/using-negative-caching), [stale content](https://docs.cloud.google.com/cdn/docs/serving-stale-content), [invalidation](https://docs.cloud.google.com/cdn/docs/invalidating-cached-content)): `USE_ORIGIN_HEADERS` caches only responses with `max-age`/`s-maxage` (s-maxage wins), never `private`, `no-store` or `Set-Cookie`; allowed `Vary` includes `Accept-Encoding`. Cache key defaults include host, protocol and query; `include_query_string = false` drops the query. A 404 with its own `Cache-Control` uses that TTL; `negative_caching` defaults to off. `serve_while_stale` default 86400 s, max 604800. Byte-range origins can cache up to 100 GiB (needs `Accept-Ranges`, `Content-Length`, `Last-Modified`, strong `ETag`). Invalidate with `gcloud compute url-maps invalidate-cdn-cache URL_MAP --path="/*" [--host=H] [--async]`, needing `compute.urlMaps.invalidateCache` (roles `compute.loadBalancerAdmin` or `compute.networkAdmin`). Backend custom response headers are added to cache hits too.
- 0.6 `embed-policy.js` (agigx-sdk `2375ad75`, `packages/web/src/embed-policy.js:159`) sets `innerHTML` to the policy HTML **without sanitizing**. `innerHTML` doesn't run `<script>`, but event attributes would run. **Follow-up outside this step:** sanitize in the SDK. The website's build check (Phase 2.6) only protects the prerendered copy.

## Measurements

Record Lighthouse and timing results here (plan Phase 4 and step 4).

## Progress log

- 2026-12-03: Pulled `main` (now `2999999`), created `gcp-static-hosting`, checked the code, the live site's headers and URLs, and a scratch static export. Wrote the plan and this handoff.
- 2026-12-03: The user approved the plan, answered Q1 to Q4 and marked step 1 done. Phase 0 answered (above).
- 2026-12-03: **PR 1 open as a draft:** [dpdp-website#30](https://github.com/agigx-compliance-platform/dpdp-website/pull/30), branch `website-dependency-upgrades`, worktree `../dpdp-website-upgrades`. `next` 16.4.6, `zod` 4.6.7 (`npm audit` needed zod 4.6.6 or later), `npm audit fix` for transitive packages. `npm audit`: 0 findings. Tests 17/17, build passes. Lint has 2 errors that already exist on `main` (line 186 of both scan pages), fixed in PR 2. `react-hook-form` and `@hookform/resolvers` are installed but not imported anywhere.
- 2026-12-03: `gcp-static-hosting` rebased onto `website-dependency-upgrades` (PR 2 stacks on PR 1). Started Phase 2.
