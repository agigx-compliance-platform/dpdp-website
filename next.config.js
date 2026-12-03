/** @type {import('next').NextConfig} */

const { PHASE_PRODUCTION_BUILD } = require('next/constants')
const { readSiteConfig } = require('./scripts/site-config.cjs')

/**
 * The site is exported as static files and served by nginx on Cloud Run
 * (docs/plans/GCP-HOSTING-PLAN.md). Security and cache headers are set by nginx
 * (deploy/nginx) and the load balancer, not here: `headers()` does not apply to an export.
 */
module.exports = (phase) => {
  // The NEXT_PUBLIC_ URLs are inlined into every page, so a production build with a
  // missing or local URL would ship a broken site. Stop the build instead.
  readSiteConfig(process.env, { production: phase === PHASE_PRODUCTION_BUILD })

  return {
    output: 'export',
    images: { unoptimized: true },
    trailingSlash: false,
    reactStrictMode: false,
    poweredByHeader: false,
  }
}
