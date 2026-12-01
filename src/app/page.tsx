import { PlatformHero } from '@/components/home/PlatformHero'
import { TrustBand } from '@/components/home/TrustBand'
import { ProductShowcase } from '@/components/home/ProductShowcase'
import { HowItFitsTogether } from '@/components/home/HowItFitsTogether'
import { FreeTools } from '@/components/home/FreeTools'
import { IntegrationsWall } from '@/components/home/IntegrationsWall'
import { ServicesOverview } from '@/components/home/ServicesOverview'
import { FinalCTA } from '@/components/home/FinalCTA'
import { FaqJsonLd } from '@/components/seo/FaqJsonLd'
import { FaqSection } from '@/components/seo/FaqSection'
import { HOME_FAQS } from '@/lib/dpdp-faqs'

export default function HomePage() {
  return (
    <>
      <FaqJsonLd faqs={HOME_FAQS} />
      <PlatformHero />
      <ProductShowcase />
      <HowItFitsTogether />
      <TrustBand />
      <FreeTools />
      <IntegrationsWall />
      <ServicesOverview />
      <FaqSection title="What is DPDP? Common questions" faqs={HOME_FAQS} />
      <FinalCTA />
    </>
  )
}
