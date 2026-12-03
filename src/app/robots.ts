import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site-url'

// Written once at build time: the site is a static export.
export const dynamic = 'force-static'

const BASE_URL = SITE_URL

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/questionnaire/results'],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  }
}
