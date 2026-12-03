'use strict'

/**
 * Build settings for the static site, shared by next.config.js, the nginx header generator and the
 * export check. The values are inlined into the browser bundle at build time, so a wrong value means
 * a broken site that still builds; a production build therefore refuses missing or local URLs.
 */

const REQUIRED_URLS = {
  siteUrl: 'NEXT_PUBLIC_SITE_URL',
  consentApiUrl: 'NEXT_PUBLIC_CONSENT_API_URL',
  dsarApiUrl: 'NEXT_PUBLIC_DSAR_API_URL',
  sdkBaseUrl: 'NEXT_PUBLIC_SDK_BASE_URL',
}

/** Hosts that must never be baked into a production build. */
const FORBIDDEN_HOST = /(^|\.)(localhost|run\.app)$|^(127\.\d+\.\d+\.\d+|0\.0\.0\.0|\[::1\])$/i

/** Google Analytics 4 without Ads features, from Google's tag CSP guide (2026-12-03). */
const GA_HOSTS = {
  script: ['https://www.googletagmanager.com'],
  img: ['https://www.googletagmanager.com', 'https://*.google-analytics.com'],
  connect: ['https://www.googletagmanager.com', 'https://*.google-analytics.com', 'https://*.google.com'],
}

function trimUrl(value) {
  const v = typeof value === 'string' ? value.trim() : ''
  return v.replace(/\/+$/, '')
}

function originOf(value) {
  try {
    return new URL(value).origin
  } catch {
    return null
  }
}

/**
 * Reads the build settings from `env`. With `production: true` it throws one error that lists every
 * missing, malformed, non-https or local value, so a bad build stops before any page is written.
 */
function readSiteConfig(env, { production }) {
  const config = {
    siteUrl: trimUrl(env.NEXT_PUBLIC_SITE_URL) || 'https://dpdpconsultancy.in',
    consentApiUrl: trimUrl(env.NEXT_PUBLIC_CONSENT_API_URL),
    dsarApiUrl: trimUrl(env.NEXT_PUBLIC_DSAR_API_URL),
    sdkBaseUrl: trimUrl(env.NEXT_PUBLIC_SDK_BASE_URL),
    consentDomain: (env.NEXT_PUBLIC_CONSENT_DOMAIN || '').trim(),
    gaMeasurementId: (env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '').trim(),
  }
  if (!production) return config

  const problems = []
  for (const [key, name] of Object.entries(REQUIRED_URLS)) {
    const raw = trimUrl(env[name])
    if (!raw) {
      problems.push(`${name} is not set`)
      continue
    }
    let url
    try {
      url = new URL(raw)
    } catch {
      problems.push(`${name} is not a URL: ${raw}`)
      continue
    }
    if (url.protocol !== 'https:') problems.push(`${name} must use https: ${raw}`)
    if (FORBIDDEN_HOST.test(url.hostname)) problems.push(`${name} must not point at ${url.hostname}: ${raw}`)
    if (url.search || url.hash) problems.push(`${name} must not have a query or fragment: ${raw}`)
    config[key] = raw
  }
  if (!config.consentDomain) problems.push('NEXT_PUBLIC_CONSENT_DOMAIN is not set')
  if (config.gaMeasurementId && !/^G-[A-Z0-9]+$/.test(config.gaMeasurementId)) {
    problems.push(`NEXT_PUBLIC_GA_MEASUREMENT_ID is not a GA4 ID: ${config.gaMeasurementId}`)
  }
  if (problems.length > 0) {
    throw new Error(`Production build settings are wrong:\n  - ${problems.join('\n  - ')}`)
  }
  return config
}

/**
 * Content Security Policy for the static pages. Only named hosts: the consent and DSAR APIs, the SDK,
 * and Google Analytics (loaded only after analytics consent). 'unsafe-inline' stays for scripts because
 * the exported HTML carries Next.js's inline bootstrap scripts (about 50 per page).
 */
function buildCsp(config, { dev = false } = {}) {
  const api = [...new Set([config.consentApiUrl, config.dsarApiUrl].map(originOf).filter(Boolean))]
  const sdk = [originOf(config.sdkBaseUrl)].filter(Boolean)
  const ga = config.gaMeasurementId ? GA_HOSTS : { script: [], img: [], connect: [] }
  const devConnect = dev ? ['ws:', 'http://localhost:*'] : []

  const directives = [
    ['default-src', ["'self'"]],
    ['script-src', ["'self'", "'unsafe-inline'", ...sdk, ...ga.script, ...(dev ? ["'unsafe-eval'"] : [])]],
    ['style-src', ["'self'", "'unsafe-inline'", ...sdk]],
    ['img-src', ["'self'", 'data:', 'blob:', ...sdk, ...ga.img]],
    ['font-src', ["'self'", 'data:']],
    ['connect-src', ["'self'", ...api, ...sdk, ...ga.connect, ...devConnect]],
    ['media-src', ["'self'"]],
    ['frame-src', ["'self'", ...sdk]],
    ['frame-ancestors', ["'none'"]],
    ['object-src', ["'none'"]],
    ['base-uri', ["'self'"]],
    ['form-action', ["'self'"]],
  ]
  const parts = directives.map(([name, values]) => `${name} ${[...new Set(values)].join(' ')}`)
  if (!dev) parts.push('upgrade-insecure-requests')
  return parts.join('; ')
}

const PERMISSIONS_POLICY = 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()'

/** Headers nginx adds to every response. HSTS, nosniff, Referrer-Policy and X-Frame-Options come from the load balancer. */
function siteHeaders(config, options) {
  return [
    ['Content-Security-Policy', buildCsp(config, options)],
    ['Permissions-Policy', PERMISSIONS_POLICY],
  ]
}

module.exports = { readSiteConfig, buildCsp, siteHeaders, GA_HOSTS, PERMISSIONS_POLICY }
