import Script from 'next/script'
import { CONSENT_API_URL, CONSENT_DOMAIN, DSAR_API_URL, SDK_BASE_URL } from '@/lib/site-endpoints'

/**
 * Loads the unified Agigx SDK:
 *   consent - cookie consent banner
 *   policies - Privacy / Cookie policy links in the footer (#agigx-policy-links)
 *   rights - DSAR + Grievance links/modals in the footer ([data-agigx-rights="footer"])
 *   form - anonymous form consent (checkbox cards on [data-agigx-form-consent]);
 *              ignored by SDK builds that do not ship form mode yet.
 */
export function AgigxSdkScripts() {
  if (!CONSENT_API_URL || !SDK_BASE_URL) return null

  return (
    <Script
      src={`${SDK_BASE_URL}/api/v1/sdk/agigx.js`}
      data-domain={CONSENT_DOMAIN}
      data-api={CONSENT_API_URL}
      data-dsar-api={DSAR_API_URL || undefined}
      data-features="consent,policies,rights,form"
      // Consent checkboxes only exist in English. Without this the form follows the browser
      // language, finds no checkboxes for other languages, and submits with no consent recorded.
      data-locale="en"
      data-logo-url="/images/brand/logo-icon.png"
      data-policy-container="agigx-policy-links"
      data-rights-footer="true"
      strategy="afterInteractive"
    />
  )
}
