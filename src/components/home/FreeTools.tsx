'use client'

import Link from 'next/link'
import { Globe, ClipboardList } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useQuestionnaireStore } from '@/store/questionnaireStore'

export function FreeTools() {
  const openModal = () => useQuestionnaireStore.getState().openModal()

  return (
    <section id="free-tools" className="scroll-mt-20 bg-background py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
            See where you stand, free
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Two quick ways to find your gaps before you talk to anyone.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="flex flex-col rounded-2xl border border-border bg-card p-7 sm:p-8">
            <Globe className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-5 text-xl font-semibold text-foreground">Scan your website</h3>
            <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">
              Checks your public site for a privacy notice, consent banner, cookies set before consent, and a
              way for people to exercise their rights. Takes about 90 seconds, no login.
            </p>
            <Link href="/privacy-exposed" className="mt-7 self-start">
              <Button variant="primary">Scan a website</Button>
            </Link>
          </div>

          <div className="flex flex-col rounded-2xl border border-border bg-card p-7 sm:p-8">
            <ClipboardList className="h-6 w-6 text-primary" aria-hidden />
            <h3 className="mt-5 text-xl font-semibold text-foreground">Check your readiness</h3>
            <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">
              Answer 10 questions about your organisation and the data you handle. You get recommendations
              on what to fix first, and which product helps.
            </p>
            <Button variant="outline" className="mt-7 self-start" onClick={openModal}>
              Start the assessment
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
