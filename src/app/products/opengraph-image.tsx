import { ogImage, OG_SIZE } from '@/lib/og-image'

// Written once at build time: the site is a static export.
export const dynamic = 'force-static'

export const alt = 'DPDP Consultancy products'
export const size = OG_SIZE
export const contentType = 'image/png'

export default function Image() {
  return ogImage(
    'DPDP Consultancy products',
    'Consent, discovery, lineage, rights, processors, and evidence.',
  )
}
