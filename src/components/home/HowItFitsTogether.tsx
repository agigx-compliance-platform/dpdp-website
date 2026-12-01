const STEPS = [
  {
    title: 'Find',
    product: 'Privacy Runway',
    body: 'Maps which systems hold personal data and what kind.',
  },
  {
    title: 'Protect',
    product: 'Cloud Guardrail',
    body: 'Checks the cloud and code around that data for open doors.',
  },
  {
    title: 'Ask and honour',
    product: 'Consent Cockpit',
    body: 'Collects consent and carries out requests in every system found.',
  },
  {
    title: 'Prove',
    product: 'Shared audit trail',
    body: 'Every step is recorded, ready for an audit or the Board.',
  },
]

export function HowItFitsTogether() {
  return (
    <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-[hsl(var(--brand-tint))] py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-[-0.03em] text-foreground sm:text-4xl">
            How the products fit together
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Compliance under the DPDP Act is a chain. If one link is missing, a data request or an audit stops
            there. The three products cover the chain end to end.
          </p>
        </div>

        <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          {/* The connecting line reads as one chain on wide screens. */}
          <span
            aria-hidden
            className="absolute left-5 right-5 top-5 hidden h-px bg-gradient-to-r from-primary via-primary/50 to-[hsl(var(--brand-red))] md:block"
          />
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-full border-2 border-primary bg-background text-sm font-semibold text-primary">
                {i + 1}
              </span>
              <h3 className="mt-5 text-lg font-semibold text-foreground">{s.title}</h3>
              <p className="mt-1 text-sm font-medium text-primary">{s.product}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
