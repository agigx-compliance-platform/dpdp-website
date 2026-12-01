'use client'

import Link from 'next/link'
import Image from 'next/image'
import { Cookie, Database, Cloud, ChevronRight, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useQuestionnaireStore } from '@/store/questionnaireStore'

/**
 * Entrance animation is CSS, not Framer Motion, so the headline paints from the
 * server HTML instead of waiting at opacity 0 for hydration.
 */
const enter = (delay: number) => ({ animationDelay: `${delay}s` })

const PRODUCTS = [
  {
    id: 'consent-cockpit',
    icon: Cookie,
    name: 'Consent Cockpit',
    job: 'Consent, notices and data requests',
    status: 'Consent captured',
  },
  {
    id: 'privacy-runway',
    icon: Database,
    name: 'Privacy Runway',
    job: 'Finds and classifies personal data',
    status: 'Data mapped',
  },
  {
    id: 'cloud-guardrail',
    icon: Cloud,
    name: 'Cloud Guardrail',
    job: 'Checks the safeguards on your cloud',
    status: 'Guardrails on',
  },
] as const

export function PlatformHero() {
  const openModal = () => useQuestionnaireStore.getState().openModal()

  return (
    <section className="relative overflow-hidden bg-background pt-28 pb-16 md:pt-36 md:pb-24">
      {/* Quiet brand wash: the lock's blue, fading out behind the platform card. */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-10 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(closest-side,hsl(var(--primary)/0.14),transparent)]"
      />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div className="max-w-xl">
            <p
              style={enter(0.05)}
              className="hero-enter inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-sm text-muted-foreground"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[hsl(var(--brand-red))]" aria-hidden />
              Built for India&apos;s DPDP Act, 2023
            </p>
            <h1
              style={enter(0.12)}
              className="hero-enter mt-6 text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.035em] text-foreground sm:text-6xl lg:text-[4.1rem]"
            >
              Put DPDP compliance on auto pilot.
            </h1>
            <p
              style={enter(0.2)}
              className="hero-enter mt-6 text-lg leading-relaxed text-muted-foreground"
            >
              DPDP Consultancy builds Privacy Auto Pilot, one platform with three products. They find the
              personal data you hold, keep it protected, and handle consent and data requests, with a record
              you can show the Data Protection Board.
            </p>
            <div style={enter(0.28)} className="hero-enter mt-9 flex flex-wrap items-center gap-3">
              <Link href="#products">
                <Button variant="primary" size="lg">
                  Explore the products
                </Button>
              </Link>
              <Button variant="outline" size="lg" onClick={openModal}>
                Take the free assessment
              </Button>
            </div>
            <p style={enter(0.34)} className="hero-enter mt-5 text-sm text-muted-foreground">
              Not sure where you stand?{' '}
              <Link href="/privacy-exposed" className="font-medium text-primary underline-offset-4 hover:underline">
                Scan your website for free
              </Link>
              , no login needed.
            </p>
          </div>

          <div style={enter(0.22)} className="hero-enter">
            <div className="relative rounded-2xl border border-border bg-card p-2 shadow-[0_24px_60px_-28px_hsl(var(--primary)/0.45)]">
              <div className="flex items-center gap-3 rounded-xl bg-[hsl(var(--brand-tint))] px-4 py-3.5">
                <Image
                  src="/images/brand/logo-icon-color.svg"
                  alt=""
                  width={32}
                  height={32}
                  className="h-8 w-8"
                  priority
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground">Privacy Auto Pilot</p>
                  <p className="text-xs text-muted-foreground">by DPDP Consultancy</p>
                </div>
                <span className="ml-auto hidden items-center gap-1.5 rounded-full bg-success/10 sm:inline-flex px-2.5 py-1 text-xs font-medium text-success">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" aria-hidden />
                  All products live
                </span>
              </div>

              <ul className="mt-2 divide-y divide-border" aria-label="Products in the platform">
                {PRODUCTS.map((p) => (
                  <li key={p.id}>
                    <a
                      href={`#${p.id}`}
                      className="group flex items-center gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-secondary/60"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <p.icon className="h-5 w-5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-foreground">{p.name}</span>
                        <span className="block text-sm text-muted-foreground">{p.job}</span>
                      </span>
                      <span className="hidden text-xs font-medium text-muted-foreground sm:block">{p.status}</span>
                      <ChevronRight
                        className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                        aria-hidden
                      />
                    </a>
                  </li>
                ))}
              </ul>

              <div className="mt-1 flex items-center gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-primary" aria-hidden />
                One audit trail across all three products
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
