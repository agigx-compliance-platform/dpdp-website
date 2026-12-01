import Link from 'next/link'
import type { ReactNode } from 'react'
import {
  Cookie,
  Database,
  Cloud,
  Check,
  ArrowRight,
  Lock,
  AlertTriangle,
  CircleCheck,
  FileCheck2,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { CONNECTOR_TYPES_AVAILABLE } from '@/lib/connectors'

type Product = {
  id: string
  icon: LucideIcon
  name: string
  headline: string
  body: string
  points: string[]
  duty: string
  href: string
  cta: string
  preview: ReactNode
}

/* ---------- Product previews: small, honest sketches of what each product does ---------- */

function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_30px_70px_-40px_hsl(var(--primary)/0.5)]">
      <div className="flex items-center gap-2 border-b border-border bg-background-secondary px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="ml-2 truncate text-xs text-muted-foreground">{title}</span>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  )
}

function Toggle({ on, locked }: { on: boolean; locked?: boolean }) {
  return (
    <span
      className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
        on ? 'bg-primary' : 'bg-muted'
      } ${locked ? 'opacity-60' : ''}`}
    >
      <span
        className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm ${on ? 'left-[1.125rem]' : 'left-0.5'}`}
      />
    </span>
  )
}

function ConsentPreview() {
  const purposes = [
    { name: 'Essential', note: 'Needed for the site to work', on: true, locked: true },
    { name: 'Analytics', note: 'How visitors use the site', on: true },
    { name: 'Marketing', note: 'Offers and ads', on: false },
  ]
  return (
    <PreviewFrame title="yourstore.in">
      <div className="rounded-xl border border-border bg-background p-4">
        <p className="text-sm font-semibold text-foreground">Choose how we use your data</p>
        <ul className="mt-3 space-y-3">
          {purposes.map((p) => (
            <li key={p.name} className="flex items-center justify-between gap-4">
              <span>
                <span className="flex items-center gap-1.5 text-sm text-foreground">
                  {p.name}
                  {p.locked && <Lock className="h-3 w-3 text-muted-foreground" aria-hidden />}
                </span>
                <span className="block text-xs text-muted-foreground">{p.note}</span>
              </span>
              <Toggle on={p.on} locked={p.locked} />
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <span className="rounded-lg border border-border py-2 text-center text-xs font-medium text-foreground">
            Reject all
          </span>
          <span className="rounded-lg bg-primary py-2 text-center text-xs font-medium text-primary-foreground">
            Save choices
          </span>
        </div>
      </div>
      <div className="mt-4 flex items-center gap-3 rounded-xl bg-success/10 px-4 py-3">
        <FileCheck2 className="h-4 w-4 shrink-0 text-success" aria-hidden />
        <p className="text-xs text-foreground">
          Choice saved with receipt <span className="font-mono">cr-8f2c48a</span>. The visitor can change it any time.
        </p>
      </div>
    </PreviewFrame>
  )
}

function RunwayPreview() {
  const rows = [
    { store: 'PostgreSQL', field: 'customers.email', kind: 'Contact' },
    { store: 'Snowflake', field: 'orders.phone', kind: 'Contact' },
    { store: 'Amazon S3', field: 'kyc/pan-cards', kind: 'Financial' },
    { store: 'Salesforce', field: 'Student.age', kind: 'Children', flag: true },
  ]
  return (
    <PreviewFrame title="Personal data inventory">
      <div className="flex items-baseline justify-between">
        <p className="text-sm font-semibold text-foreground">4 systems scanned</p>
        <p className="text-xs text-muted-foreground">12 fields hold personal data</p>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-border">
        <table className="w-full text-left text-xs">
          <thead className="bg-background-secondary text-muted-foreground">
            <tr>
              <th className="px-2.5 py-2 font-medium sm:px-3">System</th>
              <th className="px-2.5 py-2 font-medium sm:px-3">Where</th>
              <th className="px-2.5 py-2 font-medium sm:px-3">Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r) => (
              <tr key={r.field}>
                <td className="px-2.5 py-2.5 text-foreground sm:px-3">{r.store}</td>
                <td className="px-2.5 py-2.5 font-mono text-muted-foreground sm:px-3">{r.field}</td>
                <td className="px-2.5 py-2.5 sm:px-3">
                  <span
                    className={`whitespace-nowrap rounded-md px-2 py-0.5 font-medium ${
                      r.flag
                        ? 'bg-[hsl(var(--brand-red)/0.1)] text-[hsl(var(--brand-red))]'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {r.kind}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">
        Only field names and types leave your network. The records themselves stay where they are.
      </p>
    </PreviewFrame>
  )
}

function GuardrailPreview() {
  const checks = [
    { label: 'Storage bucket kyc-docs is public', state: 'fail' as const },
    { label: 'Databases encrypted at rest', state: 'pass' as const },
    { label: 'Access logging switched on', state: 'pass' as const },
    { label: 'API key committed in a repository', state: 'warn' as const },
  ]
  return (
    <PreviewFrame title="Safeguard checks">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-foreground">AWS, Azure, GCP and Kubernetes</p>
        <p className="text-xs text-muted-foreground">Checked continuously</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full w-[82%] rounded-full bg-primary" />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">82% of checks passing</p>
      <ul className="mt-4 space-y-2">
        {checks.map((c) => (
          <li key={c.label} className="flex items-center gap-3 rounded-xl border border-border px-3 py-2.5">
            {c.state === 'pass' ? (
              <CircleCheck className="h-4 w-4 shrink-0 text-success" aria-hidden />
            ) : c.state === 'fail' ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-[hsl(var(--brand-red))]" aria-hidden />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0 text-warning" aria-hidden />
            )}
            <span className="flex-1 text-xs text-foreground">{c.label}</span>
            {c.state !== 'pass' && (
              <span className="rounded-md bg-background-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                Owner assigned
              </span>
            )}
          </li>
        ))}
      </ul>
    </PreviewFrame>
  )
}

const PRODUCTS: Product[] = [
  {
    id: 'consent-cockpit',
    icon: Cookie,
    name: 'Consent Cockpit',
    headline: 'Ask for consent the right way, and keep the proof.',
    body: 'A cookie banner, privacy notice and consent records for your website and apps. People choose what they allow, change their mind any time, and raise data requests or grievances in one place.',
    points: [
      'Trackers stay off until a visitor says yes',
      'Consent per purpose, withdrawn in one click',
      'Access, correction and erasure requests with deadlines',
      'A tamper-evident record of every choice',
    ],
    duty: 'Notice, consent and Data Principal rights',
    href: '/consent-management',
    cta: 'Explore Consent Cockpit',
    preview: <ConsentPreview />,
  },
  {
    id: 'privacy-runway',
    icon: Database,
    name: 'Privacy Runway',
    headline: 'Know exactly where personal data lives.',
    body: 'Connects to the databases, warehouses, storage and business apps you already run, then finds and classifies the personal data in them. A data request reaches every system that holds that person.',
    points: [
      `${CONNECTOR_TYPES_AVAILABLE} connector types, from PostgreSQL to Salesforce`,
      "Flags contact, financial and children's data",
      'Shows how data moves between systems',
      'Records never leave your network',
    ],
    duty: 'Data inventory, erasure and retention',
    href: '/data-discovery',
    cta: 'Explore Privacy Runway',
    preview: <RunwayPreview />,
  },
  {
    id: 'cloud-guardrail',
    icon: Cloud,
    name: 'Cloud Guardrail',
    headline: 'Keep the safeguards switched on.',
    body: 'Watches your cloud accounts, clusters and code for gaps that put personal data at risk, such as open storage, missing encryption or logging turned off, and gives each finding an owner.',
    points: [
      'AWS, Azure, GCP and Kubernetes',
      'Public storage and over-broad access',
      'Secrets and identifiers committed to code',
      'Findings feed your personal data inventory',
    ],
    duty: 'Reasonable security safeguards and breach readiness',
    href: '/infra-posture',
    cta: 'Explore Cloud Guardrail',
    preview: <GuardrailPreview />,
  },
]

export function ProductShowcase() {
  return (
    <section id="products" className="scroll-mt-20 bg-background py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-[2.6rem] sm:leading-[1.1]">
            One platform. Three products that work together.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Start with the one you need most. Each product works on its own and shares the same data, settings
            and audit trail when you add the next.
          </p>
        </div>

        <div className="mt-16 space-y-24 md:space-y-32">
          {PRODUCTS.map((p, i) => (
            <article
              key={p.id}
              id={p.id}
              aria-labelledby={`${p.id}-title`}
              className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-2 lg:gap-16"
            >
              <div className={i % 2 === 1 ? 'min-w-0 lg:order-2' : 'min-w-0'}>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <p.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <h3 id={`${p.id}-title`} className="text-xl font-semibold text-foreground">
                    {p.name}
                  </h3>
                </div>
                <p className="mt-6 text-2xl font-semibold leading-snug tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
                  {p.headline}
                </p>
                <p className="mt-4 leading-relaxed text-muted-foreground">{p.body}</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {p.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                      {pt}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-muted-foreground">
                  Covers: <span className="font-medium text-foreground">{p.duty}</span>
                </p>
                <Link
                  href={p.href}
                  className="mt-6 inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
                >
                  {p.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
              </div>
              <div className={i % 2 === 1 ? 'min-w-0 lg:order-1' : 'min-w-0'}>{p.preview}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
