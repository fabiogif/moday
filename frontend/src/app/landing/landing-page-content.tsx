import dynamic from 'next/dynamic'
import { LandingNavbar } from './components/navbar'
import { HeroSection } from './components/hero-section'
import { BenefitsSection } from './components/benefits-section'
import { PricingSection } from './components/pricing-section'
import { GuaranteeSection } from './components/guarantee-section'
import { SecuritySection } from './components/security-section'
import { CTASection } from './components/cta-section'
import { FloatingCTABar } from './components/floating-cta-bar'
import { LandingFooter } from './components/footer'
import { LandingLightThemeLock } from './components/landing-light-theme-lock'
import type { LandingPlan } from '@/lib/landing-plans'

const FaqSection = dynamic(
  () => import('./components/faq-section').then((m) => ({ default: m.FaqSection })),
  { loading: () => <div className="py-24" aria-hidden="true" /> }
)

// Página enxuta, um único objetivo (iniciar o teste): atenção → benefícios → planos → garantia → objeções → ação.
type LandingPageContentProps = {
  plans?: LandingPlan[]
}

export function LandingPageContent({ plans }: LandingPageContentProps) {
  return (
    <LandingLightThemeLock>
      <LandingNavbar />

      <main>
        <HeroSection />
        <BenefitsSection />
        <PricingSection initialPlans={plans} />
        <GuaranteeSection />
        <SecuritySection />
        <FaqSection />
        <CTASection />
      </main>

      <LandingFooter />
      <FloatingCTABar />
    </LandingLightThemeLock>
  )
}
