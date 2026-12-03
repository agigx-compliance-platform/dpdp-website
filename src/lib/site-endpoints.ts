/**
 * Backend URLs the browser calls, fixed at build time from NEXT_PUBLIC_ settings.
 *
 * A production build refuses missing, non-https or local values (scripts/site-config.cjs, called
 * from next.config.js). The local defaults sit behind a NODE_ENV check that Next.js inlines, so
 * they compile away in production and never reach the exported pages (scripts/check-export.mjs
 * fails the build if a localhost URL does).
 */
function clean(value: string | undefined): string {
  return value?.trim().replace(/\/+$/, '') ?? ''
}

/** Consent Management Service, e.g. https://api.dpdpconsultancy.in/consent. */
export const CONSENT_API_URL =
  clean(process.env.NEXT_PUBLIC_CONSENT_API_URL) ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8084')

/** Agigx SDK host serving agigx.js and embed-policy.js, e.g. https://sdk.dpdpconsultancy.in. */
export const SDK_BASE_URL =
  clean(process.env.NEXT_PUBLIC_SDK_BASE_URL) ||
  (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5001')

/** DSAR Management Service for rights requests; empty lets the SDK use its own default. */
export const DSAR_API_URL = clean(process.env.NEXT_PUBLIC_DSAR_API_URL)

/** Domain registered in Consent Cockpit for this site's banner, forms and policies. */
export const CONSENT_DOMAIN = process.env.NEXT_PUBLIC_CONSENT_DOMAIN?.trim() || 'dpdpconsultancy.in'
