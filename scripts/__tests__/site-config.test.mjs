import { describe, expect, it } from 'vitest'
import siteConfig from '../site-config.cjs'

const { readSiteConfig, buildCsp, siteHeaders } = siteConfig

const PROD = {
  NEXT_PUBLIC_SITE_URL: 'https://dpdpconsultancy.in',
  NEXT_PUBLIC_CONSENT_API_URL: 'https://api.dpdpconsultancy.in/consent',
  NEXT_PUBLIC_DSAR_API_URL: 'https://api.dpdpconsultancy.in/dsar',
  NEXT_PUBLIC_SDK_BASE_URL: 'https://sdk.dpdpconsultancy.in/',
  NEXT_PUBLIC_CONSENT_DOMAIN: 'dpdpconsultancy.in',
  NEXT_PUBLIC_GA_MEASUREMENT_ID: 'G-J3K2W552FT',
}

describe('readSiteConfig', () => {
  it('accepts the production settings and trims trailing slashes', () => {
    const config = readSiteConfig(PROD, { production: true })
    expect(config.sdkBaseUrl).toBe('https://sdk.dpdpconsultancy.in')
    expect(config.consentApiUrl).toBe('https://api.dpdpconsultancy.in/consent')
  })

  it('lists every problem in one error', () => {
    const env = { ...PROD, NEXT_PUBLIC_CONSENT_API_URL: '', NEXT_PUBLIC_SDK_BASE_URL: 'http://localhost:5001' }
    expect(() => readSiteConfig(env, { production: true })).toThrow(
      /NEXT_PUBLIC_CONSENT_API_URL is not set[\s\S]*NEXT_PUBLIC_SDK_BASE_URL must use https[\s\S]*must not point at localhost/,
    )
  })

  it.each([
    ['the retired run.app consent URL', 'https://consent-management-service-ywx2kc3tdq-ma.a.run.app'],
    ['plain http', 'http://api.dpdpconsultancy.in/consent'],
    ['a loopback address', 'https://127.0.0.1:8084'],
    ['a query string', 'https://api.dpdpconsultancy.in/consent?x=1'],
  ])('refuses %s', (_name, url) => {
    expect(() => readSiteConfig({ ...PROD, NEXT_PUBLIC_CONSENT_API_URL: url }, { production: true })).toThrow(
      /NEXT_PUBLIC_CONSENT_API_URL/,
    )
  })

  it('refuses a malformed analytics ID', () => {
    expect(() => readSiteConfig({ ...PROD, NEXT_PUBLIC_GA_MEASUREMENT_ID: 'UA-1' }, { production: true })).toThrow(/GA4/)
  })

  it('does not check development builds', () => {
    expect(() => readSiteConfig({}, { production: false })).not.toThrow()
  })
})

describe('buildCsp', () => {
  const csp = buildCsp(readSiteConfig(PROD, { production: true }))
  const directive = (name) => csp.split('; ').find((d) => d.startsWith(`${name} `))

  it('names its hosts instead of allowing any https source', () => {
    expect(csp).not.toMatch(/(^|\s)https:(\s|;|$)/)
    expect(csp).not.toMatch(/(^|\s)\*(\s|;|$)/)
  })

  it('lets the browser reach consent, DSAR and the SDK', () => {
    expect(directive('connect-src')).toContain('https://api.dpdpconsultancy.in')
    expect(directive('connect-src')).toContain('https://sdk.dpdpconsultancy.in')
    expect(directive('script-src')).toContain('https://sdk.dpdpconsultancy.in')
  })

  it('allows Google Analytics only when an ID is set', () => {
    expect(directive('script-src')).toContain('https://www.googletagmanager.com')
    const noGa = buildCsp(readSiteConfig({ ...PROD, NEXT_PUBLIC_GA_MEASUREMENT_ID: '' }, { production: true }))
    expect(noGa).not.toContain('googletagmanager')
  })

  it('blocks framing, plugins and base tag changes, and upgrades http', () => {
    expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'")
    expect(directive('object-src')).toBe("object-src 'none'")
    expect(directive('base-uri')).toBe("base-uri 'self'")
    expect(directive('form-action')).toBe("form-action 'self'")
    expect(csp.endsWith('upgrade-insecure-requests')).toBe(true)
    expect(csp).not.toContain('unsafe-eval')
  })

  it('relaxes only for local development', () => {
    const dev = buildCsp(readSiteConfig(PROD, { production: true }), { dev: true })
    expect(dev).toContain("'unsafe-eval'")
    expect(dev).not.toContain('upgrade-insecure-requests')
  })

  it('has no line breaks or quotes that would break the nginx header', () => {
    for (const [, value] of siteHeaders(readSiteConfig(PROD, { production: true }))) {
      expect(value).not.toMatch(/[\r\n"]/)
    }
  })
})

describe('nginxHeaderInclude', async () => {
  const { nginxHeaderInclude } = await import('../write-nginx-headers.mjs')
  const include = nginxHeaderInclude(readSiteConfig(PROD, { production: true }))

  it('adds each header to every response, including errors', () => {
    const lines = include.trim().split('\n').filter((l) => l.startsWith('add_header'))
    expect(lines.map((l) => l.split(' ')[1])).toEqual(['Content-Security-Policy', 'Permissions-Policy', 'X-Robots-Tag'])
    for (const line of lines) expect(line.endsWith(' always;')).toBe(true)
  })

  it('quotes the CSP so nginx reads it as one value', () => {
    expect(include).toContain(`add_header Content-Security-Policy "${buildCsp(readSiteConfig(PROD, { production: true }))}" always;`)
  })
})
