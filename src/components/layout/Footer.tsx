import Link from 'next/link'
import { PrivacyChoicesLink } from '@/components/consent/PrivacyChoicesLink'

const footerSections = [
  {
    title: 'Company',
    links: [
      { label: 'About DPDP Consultancy', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'Partnership', href: '/partnership' },
    ],
  },
  {
    title: 'Products',
    links: [
      { label: 'All Products', href: '/products' },
      { label: 'Privacy Exposed', href: '/privacy-exposed' },
      { label: 'Consent Management', href: '/consent-management' },
      { label: 'Cookie consent', href: '/cookie-consent' },
      { label: 'Policy and notice', href: '/policy-notice' },
      { label: 'DPDP Platform', href: '/dpdp-platform' },
      { label: 'Compliance Scanner', href: '/products#trustscope' },
      { label: 'DSAR Platform', href: '/products#dsar-platform' },
      { label: 'Data Discovery', href: '/data-discovery' },
      { label: 'Data Lineage', href: '/data-lineage' },
      { label: 'Infrastructure posture', href: '/infra-posture' },
    ],
  },
  {
    title: 'Services',
    links: [
      { label: 'All Services', href: '/services' },
      { label: 'Solutions by Industry', href: '/solutions' },
      { label: 'What is DPDP?', href: '/what-is-dpdp' },
      { label: 'DPDP Compliance', href: '/dpdp-compliance' },
      { label: 'Start Assessment', href: '/questionnaire' },
    ],
  },
  {
    title: 'Legal',
    links: [{ label: 'Terms', href: '/terms' }],
    sdkPolicyLinks: true,
  },
]

export function Footer() {
  return (
    <footer className="bg-background-secondary border-t border-border">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="mb-12">
          <Link href="/" className="text-lg font-semibold text-foreground hover:text-primary transition-colors">
            DPDP Consultancy
          </Link>
          <p className="mt-2 lg:whitespace-nowrap text-[clamp(0.7rem,1.15vw,0.875rem)] text-muted-foreground">
            DPDP Consultancy (dpdpconsultancy.in) helps Indian enterprises turn DPDP Act 2023 obligations into enforceable privacy, consent, and AI governance controls.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="text-sm font-semibold text-foreground mb-4">
                {section.title}
              </h4>
              <ul className="space-y-2.5">
                {'sdkPolicyLinks' in section && section.sdkPolicyLinks ? (
                  <li>
                    <div
                      id="agigx-policy-links"
                      data-agigx-layout="stack"
                      className="flex flex-col items-start gap-2.5 text-sm text-muted-foreground [&_a]:hover:text-foreground [&_a]:transition-colors"
                    >
                      {/* Crawlable fallback; the Agigx policy-links SDK swaps in the configured links. */}
                      <a href="/privacy-policy">Privacy Policy</a>
                      <a href="/cookie-policy">Cookie Policy</a>
                    </div>
                  </li>
                ) : null}
                {'sdkPolicyLinks' in section && section.sdkPolicyLinks ? (
                  <li className="flex flex-col items-start gap-2.5 text-sm text-muted-foreground">
                    <PrivacyChoicesLink className="hover:text-foreground transition-colors" />
                    <a href="/privacy-policy#your-rights" className="hover:text-foreground transition-colors">
                      Your data rights
                    </a>
                  </li>
                ) : null}
                {'sdkPolicyLinks' in section && section.sdkPolicyLinks ? (
                  <li>
                    {/* DSAR + Grievance links injected by the Agigx rights SDK */}
                    <span
                      data-agigx-rights="footer"
                      data-agigx-layout="stack"
                      className="flex flex-col items-start gap-2.5 text-sm text-muted-foreground [&_button:hover]:text-foreground"
                    />
                  </li>
                ) : null}
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-sm text-muted-foreground text-center sm:text-left">
            Copyright © 2026 DPDP Consultancy (dpdpconsultancy.in), India. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
