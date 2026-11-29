import type { Metadata } from 'next'
import Link from 'next/link'
import { SectionWrapper } from '@/components/ui/SectionWrapper'
import { BreadcrumbJsonLd } from '@/components/seo/BreadcrumbJsonLd'
import { pageSeo } from '@/lib/page-metadata'

export const metadata: Metadata = pageSeo({
  title: 'Terms of Service',
  description:
    'Terms of service for Privacy Auto Pilot (Consent Cockpit, Privacy Runway, Cloud Guardrail), the free tools and dpdpconsultancy.in.',
  path: '/terms',
  keywords: ['DPDP Consultancy terms of service', 'Privacy Auto Pilot terms', 'Consent Cockpit terms'],
})

const CONTACT_EMAIL = 'operations@dpdpconsultancy.in'

export default function TermsPage() {
  return (
    <>
      <BreadcrumbJsonLd items={[{ name: 'Terms of Service', href: '/terms' }]} />
      <SectionWrapper className="pt-32 md:pt-40 pb-20">
        <article className="mx-auto max-w-3xl text-[15px] leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a:hover]:underline [&_h2]:mb-3 [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-foreground [&_li]:pl-1 [&_p+p]:mt-3 [&_p+ul]:mt-3 [&_ul+p]:mt-3 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-primary">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Terms of Service</h1>
        <p className="mt-3 text-sm text-muted-foreground">Last updated: 29 November 2026</p>

        <h2>1. About these terms</h2>
        <p>
          These terms apply when you use Privacy Auto Pilot, the compliance platform at app.dpdpconsultancy.in made up
          of Consent Cockpit, Privacy Runway and Cloud Guardrail (together, the &quot;Platform&quot;), the free scans
          and questionnaires, and the website dpdpconsultancy.in. The Platform and website are provided by DPDP
          Consultancy (&quot;we&quot;, &quot;us&quot;).
        </p>
        <p>
          &quot;You&quot; means the organisation that signs up for or uses the Platform, and the people it allows to
          use it. If you accept these terms for an organisation, you confirm that you are authorised to do so. Where
          your organisation has signed an order form or agreement with us, that document applies together with these
          terms and prevails if the two conflict.
        </p>

        <h2>2. Accounts and access</h2>
        <ul>
          <li>Only people your organisation authorises may use its account, each with their own login.</li>
          <li>
            Keep passwords and access tokens confidential. You are responsible for activity under your account and for
            removing access when someone leaves your organisation.
          </li>
          <li>
            Tell us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> as soon as you suspect unauthorised
            access.
          </li>
        </ul>

        <h2>3. Your role and responsibilities</h2>
        <p>
          When you use the Platform to collect consent, publish notices, handle data principal requests or map
          personal data, your organisation is the Data Fiduciary under the Digital Personal Data Protection Act,
          2023. You decide the purposes and means of processing, and you remain responsible for:
        </p>
        <ul>
          <li>the purposes, notices, policies, banners and messages you configure and publish;</li>
          <li>having a lawful basis for the personal data you bring into the Platform;</li>
          <li>reviewing and acting on data principal requests and grievances within the time the law requires;</li>
          <li>connecting only the websites, systems and cloud accounts you own or are authorised to manage.</li>
        </ul>
        <p>
          The Platform gives you tools and records to meet these duties. Configuring it correctly for your
          organisation is your responsibility.
        </p>

        <h2>4. Our role as Data Processor</h2>
        <p>
          For personal data that you or your users submit to the Platform, we act as your Data Processor. We will:
        </p>
        <ul>
          <li>process that data only to provide, secure and support the Platform, and on your documented instructions;</li>
          <li>ensure that our staff with access to it are bound by confidentiality;</li>
          <li>apply reasonable security safeguards to protect it against personal data breaches;</li>
          <li>
            notify you without undue delay after becoming aware of a personal data breach affecting your data, with
            the information we have, so that you can meet your own notification duties;
          </li>
          <li>help you respond to data principal requests through the features of the Platform;</li>
          <li>return or delete your data when our services end, as described in section 11.</li>
        </ul>
        <p>
          We may use service providers such as hosting and email delivery to run the Platform. They process data only
          for that purpose and under obligations consistent with these terms.
        </p>

        <h2>5. Acceptable use</h2>
        <p>You must not:</p>
        <ul>
          <li>use the Platform for anything unlawful, or to process personal data without a lawful basis;</li>
          <li>scan, monitor or connect websites, systems or accounts that you are not authorised to manage;</li>
          <li>try to access other customers&apos; data, or test, probe or bypass the Platform&apos;s security;</li>
          <li>upload malicious code, or overload or disrupt the Platform;</li>
          <li>copy, resell or reverse engineer the Platform, except where the law expressly allows it;</li>
          <li>work around plan limits or usage quotas.</li>
        </ul>

        <h2>6. Free tools and website content</h2>
        <p>
          Free website scans, questionnaires and assessments produce indicative results based on what can be observed
          at the time. Website content is general information about DPDP compliance. Neither is legal advice, and
          neither replaces a review of your own processing.
        </p>

        <h2>7. Plans, fees and taxes</h2>
        <p>
          Paid features, usage limits and fees are set out in your order form or plan. Fees are exclusive of
          applicable taxes, including GST, which are charged in addition. If an invoice remains unpaid after its due
          date, we may suspend paid features after giving you notice.
        </p>

        <h2>8. Your data and our intellectual property</h2>
        <p>
          You keep all rights in the data and content you put into the Platform. You allow us to use it only to provide
          and support the Platform for you. We own the Platform, its software, designs and documentation, and these
          terms do not transfer them to you. If you send us feedback, we may use it to improve our services without any
          obligation to you.
        </p>

        <h2>9. Confidentiality</h2>
        <p>
          Each of us will keep the other&apos;s non-public business, technical and personal information confidential,
          use it only for the purpose of these terms, and protect it with at least reasonable care. This does not apply
          to information that is public through no fault of the receiving party, or that must be disclosed by law.
        </p>

        <h2>10. Availability, support and changes</h2>
        <p>
          We work to keep the Platform available and secure, and we may carry out maintenance or improve features
          over time. Support is available at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Any service
          levels we commit to are set out in your order form.
        </p>

        <h2>11. Suspension, termination and your data</h2>
        <p>
          You may stop using the Platform at any time, subject to your order form. We may suspend or end access if you
          materially breach these terms and do not fix the breach after notice, or immediately where needed to protect
          the Platform, other customers or data principals.
        </p>
        <p>
          If you ask within 30 days after your access ends, we will provide an export of your data in a commonly used
          format. After that we delete your data, except for records we must keep by law, which we keep only for as
          long as required.
        </p>

        <h2>12. Disclaimers</h2>
        <p>
          The Platform helps you manage DPDP obligations. Compliance depends on how your organisation configures and
          operates it, so we do not guarantee that using the Platform makes your organisation compliant with any law.
          To the extent the law allows, the Platform is provided without warranties other than those set out in these
          terms or your order form.
        </p>

        <h2>13. Limitation of liability</h2>
        <p>
          To the extent the law allows, neither party is liable for indirect or consequential loss, or for lost
          profits, revenue or goodwill. Our total liability arising out of these terms in any 12 months is limited to
          the fees you paid us for the Platform in the 12 months before the event giving rise to the claim. These
          limits do not apply to a party&apos;s fraud, or to any liability that cannot be limited by law.
        </p>

        <h2>14. Indemnity</h2>
        <p>
          You will compensate us for claims by third parties arising from content you publish through the Platform,
          from your instructions about personal data, or from your use of the Platform in breach of these terms or the
          law.
        </p>

        <h2>15. Changes to these terms</h2>
        <p>
          We may update these terms. We will post the new version on this page with a new date and, for material
          changes, notify account administrators by email before they take effect. Continuing to use the Platform
          after that date means you accept the updated terms.
        </p>

        <h2>16. Governing law and disputes</h2>
        <p>
          These terms are governed by the laws of India. The courts at Chennai, Tamil Nadu have exclusive jurisdiction
          over any dispute arising from them.
        </p>

        <h2>17. Contact</h2>
        <p>
          DPDP Consultancy, Chennai, Tamil Nadu, India. Questions about these terms:{' '}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. To exercise your rights over your own personal data,
          see our <Link href="/privacy-policy#your-rights">Privacy Policy</Link>.
        </p>

        <p className="mt-10">
          <Link href="/">← Back to home</Link>
        </p>
        </article>
      </SectionWrapper>
    </>
  )
}
