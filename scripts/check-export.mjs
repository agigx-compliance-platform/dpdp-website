#!/usr/bin/env node
/**
 * Checks the static export in out/ before it goes into the nginx image (Dockerfile). Fails when a
 * page in the sitemap has no file or the wrong canonical link, a share image is missing, a local or
 * retired backend URL was inlined, a required file is missing, or a policy page shipped without its
 * text. Run after `next build`: `node scripts/check-export.mjs [out]`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)

const REQUIRED_FILES = ['index.html', '404.html', 'robots.txt', 'sitemap.xml', 'llms.txt', 'BingSiteAuth.xml', 'favicon.ico', 'opengraph-image']
const TEXT_FILE = /\.(html|js|txt|xml|json|css|map)$/
const FORBIDDEN_TEXT = [
  [/https?:\/\/localhost:\d/, 'a localhost URL'],
  [/https?:\/\/127\.0\.0\.1/, 'a loopback URL'],
  [/[a-z0-9-]+\.[a-z0-9-]+\.run\.app/i, 'a run.app URL (backends are reached through api.dpdpconsultancy.in)'],
]
const POLICY_PAGES = [
  ['privacy-policy.html', 'agigx-privacy-policy'],
  ['cookie-policy.html', 'agigx-cookie-policy'],
]
const REMOVED_PAGES = ['privacy-pitstop.html']

function walk(dir) {
  const files = []
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) files.push(...walk(path))
    else files.push(path)
  }
  return files
}

/** out/ file for a path on the site: "/" is index.html, "/about" is about.html. */
export function fileForPath(path) {
  const clean = path.replace(/\/+$/, '')
  return clean === '' ? 'index.html' : `${clean.replace(/^\//, '')}.html`
}

function attr(html, pattern) {
  return pattern.exec(html)?.[1]
}

/** Returns a list of problems; empty means the export is fine. */
export function checkExport(outDir, { siteUrl, allowMissingPolicy = false }) {
  const problems = []
  const site = siteUrl.replace(/\/+$/, '')
  if (!existsSync(outDir)) return [`${outDir} does not exist; run next build first`]

  for (const file of REQUIRED_FILES) {
    if (!existsSync(join(outDir, file))) problems.push(`missing ${file}`)
  }
  for (const file of REMOVED_PAGES) {
    if (existsSync(join(outDir, file))) problems.push(`${file} should not exist (the page was removed)`)
  }

  const robots = existsSync(join(outDir, 'robots.txt')) ? readFileSync(join(outDir, 'robots.txt'), 'utf8') : ''
  if (robots && !robots.includes(`Sitemap: ${site}/sitemap.xml`)) problems.push(`robots.txt does not point at ${site}/sitemap.xml`)

  const sitemap = existsSync(join(outDir, 'sitemap.xml')) ? readFileSync(join(outDir, 'sitemap.xml'), 'utf8') : ''
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  if (sitemap && locs.length === 0) problems.push('sitemap.xml lists no pages')

  for (const loc of locs) {
    if (!loc.startsWith(site)) {
      problems.push(`sitemap URL ${loc} is not on ${site}`)
      continue
    }
    const path = loc.slice(site.length) || '/'
    const file = fileForPath(path)
    const full = join(outDir, file)
    if (!existsSync(full)) {
      problems.push(`sitemap URL ${loc} has no ${file}`)
      continue
    }
    const html = readFileSync(full, 'utf8')
    const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/)
    const expected = path === '/' ? site : `${site}${path}`
    if (canonical !== expected) problems.push(`${file}: canonical is ${canonical ?? 'missing'}, expected ${expected}`)
    for (const m of html.matchAll(/<meta property="og:image" content="([^"]+)"/g)) {
      const image = m[1]
      if (!image.startsWith(site)) continue
      const imageFile = decodeURIComponent(new URL(image).pathname).replace(/^\//, '')
      if (!existsSync(join(outDir, imageFile))) problems.push(`${file}: og:image ${image} has no file`)
    }
  }

  if (!allowMissingPolicy) {
    for (const [file, id] of POLICY_PAGES) {
      const full = join(outDir, file)
      if (!existsSync(full)) {
        problems.push(`missing ${file}`)
        continue
      }
      const html = readFileSync(full, 'utf8')
      const at = html.indexOf(`id="${id}"`)
      if (at < 0 || html.slice(at, at + 800).includes('animate-pulse')) {
        problems.push(`${file} has no policy text (set ALLOW_MISSING_POLICY=1 only for local and test builds)`)
      }
    }
  }

  for (const path of walk(outDir)) {
    if (!TEXT_FILE.test(path)) continue
    const text = readFileSync(path, 'utf8')
    for (const [pattern, what] of FORBIDDEN_TEXT) {
      if (pattern.test(text)) problems.push(`${relative(outDir, path)} contains ${what}`)
    }
  }
  return problems
}

function main() {
  const outDir = process.argv[2] || 'out'
  // Same settings Next.js used for the build (.env.production plus build arguments).
  require('@next/env').loadEnvConfig(process.cwd(), false, { info: () => {}, error: console.error })
  const { readSiteConfig } = require('./site-config.cjs')
  const config = readSiteConfig(process.env, { production: true })
  const allowMissingPolicy = process.env.ALLOW_MISSING_POLICY === '1'
  const problems = checkExport(outDir, { siteUrl: config.siteUrl, allowMissingPolicy })
  if (problems.length > 0) {
    console.error(`Export check failed (${problems.length}):\n  - ${problems.join('\n  - ')}`)
    process.exit(1)
  }
  console.log(`Export check passed${allowMissingPolicy ? ' (policy text not required: ALLOW_MISSING_POLICY=1)' : ''}.`)
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main()
