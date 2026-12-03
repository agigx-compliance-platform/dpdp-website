import { ogImage, OG_SIZE } from '@/lib/og-image'

// Written once at build time: the site is a static export.
export const dynamic = 'force-static'

export const alt = 'Data discovery for DPDP'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogImage(
    'See where personal data lives.',
    'An inventory of systems and fields. Records stay in your network.',
  )
}
