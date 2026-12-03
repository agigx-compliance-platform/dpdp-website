import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkExport, fileForPath } from '../check-export.mjs'

const SITE = 'https://dpdpconsultancy.in'
let out

function write(path, content = 'x') {
  const full = join(out, path)
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content)
}

function page(path, { canonical = path === '/' ? SITE : `${SITE}${path}`, ogImage, body = '' } = {}) {
  const og = ogImage ? `<meta property="og:image" content="${ogImage}"/>` : ''
  return `<html><head><link rel="canonical" href="${canonical}"/>${og}</head><body>${body}</body></html>`
}

const POLICY_TEXT = '<div id="agigx-privacy-policy" class="prose"><h2>Policy</h2></div>'
const COOKIE_TEXT = '<div id="agigx-cookie-policy" class="prose"><h2>Cookies</h2></div>'

function goodExport() {
  write('index.html', page('/', { ogImage: `${SITE}/opengraph-image?abc` }))
  write('about.html', page('/about'))
  write('privacy-policy.html', page('/privacy-policy', { body: POLICY_TEXT }))
  write('cookie-policy.html', page('/cookie-policy', { body: COOKIE_TEXT }))
  write('404.html', page('/'))
  write('robots.txt', `User-Agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`)
  write(
    'sitemap.xml',
    ['', '/about', '/privacy-policy', '/cookie-policy'].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join(''),
  )
  for (const f of ['llms.txt', 'BingSiteAuth.xml', 'favicon.ico', 'opengraph-image']) write(f)
  write('_next/static/chunks/app.js', 'fetch("https://api.dpdpconsultancy.in/consent")')
}

beforeEach(() => {
  out = mkdtempSync(join(tmpdir(), 'export-check-'))
  goodExport()
})
afterEach(() => rmSync(out, { recursive: true, force: true }))

describe('checkExport', () => {
  it('passes a complete export', () => {
    expect(checkExport(out, { siteUrl: SITE })).toEqual([])
  })

  it('reports a sitemap page with no file', () => {
    rmSync(join(out, 'about.html'))
    expect(checkExport(out, { siteUrl: SITE })).toContain(`sitemap URL ${SITE}/about has no about.html`)
  })

  it('reports a wrong canonical link', () => {
    write('about.html', page('/about', { canonical: `${SITE}/about/` }))
    expect(checkExport(out, { siteUrl: SITE })).toContain(
      `about.html: canonical is ${SITE}/about/, expected ${SITE}/about`,
    )
  })

  it('reports a missing share image', () => {
    rmSync(join(out, 'opengraph-image'))
    const problems = checkExport(out, { siteUrl: SITE })
    expect(problems).toContain('missing opengraph-image')
    expect(problems).toContain(`index.html: og:image ${SITE}/opengraph-image?abc has no file`)
  })

  it.each([
    ['http://localhost:8084/api', 'a localhost URL'],
    ['https://consent-management-service-ywx2kc3tdq-ma.a.run.app', 'a run.app URL'],
    ['http://127.0.0.1:5001', 'a loopback URL'],
  ])('reports %s inlined into the bundle', (url, what) => {
    write('_next/static/chunks/bad.js', `const u="${url}"`)
    expect(checkExport(out, { siteUrl: SITE }).join('\n')).toContain(`bad.js contains ${what}`)
  })

  it('allows the word localhost on its own, as in the scan host blocklist', () => {
    write('_next/static/chunks/hosts.js', 'new Set(["localhost","metadata.google.internal"])')
    expect(checkExport(out, { siteUrl: SITE })).toEqual([])
  })

  it('reports a policy page that shipped the loading placeholder', () => {
    write(
      'privacy-policy.html',
      page('/privacy-policy', { body: '<div id="agigx-privacy-policy"><div class="animate-pulse"></div></div>' }),
    )
    expect(checkExport(out, { siteUrl: SITE })).toContain(
      'privacy-policy.html has no policy text (set ALLOW_MISSING_POLICY=1 only for local and test builds)',
    )
    expect(checkExport(out, { siteUrl: SITE, allowMissingPolicy: true })).toEqual([])
  })

  it('reports the removed /privacy-pitstop page if it comes back', () => {
    write('privacy-pitstop.html', page('/privacy-pitstop'))
    expect(checkExport(out, { siteUrl: SITE })).toContain('privacy-pitstop.html should not exist (the page was removed)')
  })

  it('reports robots.txt pointing at the wrong sitemap', () => {
    write('robots.txt', 'Sitemap: https://example.com/sitemap.xml\n')
    expect(checkExport(out, { siteUrl: SITE })).toContain(`robots.txt does not point at ${SITE}/sitemap.xml`)
  })
})

describe('fileForPath', () => {
  it('maps site paths to exported files', () => {
    expect(fileForPath('/')).toBe('index.html')
    expect(fileForPath('/about')).toBe('about.html')
    expect(fileForPath('/questionnaire/results')).toBe('questionnaire/results.html')
  })
})
