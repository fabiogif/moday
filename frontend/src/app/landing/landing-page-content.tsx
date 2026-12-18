import dynamic from 'next/dynamic'
import { Suspense } from 'react'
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

const FaqSection = dynamic(
  () => import('./components/faq-section').then((m) => ({ default: m.FaqSection })),
  { loading: () => <div className="py-24" aria-hidden="true" /> }
)

function HeroFallback() {
  return <div className="min-h-[60vh] pt-32" aria-hidden="true" />
}

// Página enxuta, um único objetivo (iniciar o teste): atenção → benefícios → planos → garantia → objeções → ação.
export function LandingPageContent() {
  return (
    <LandingLightThemeLock>
      <LandingNavbar />

      <main>
        <Suspense fallback={<HeroFallback />}>
          <HeroSection />
        </Suspense>
        <BenefitsSection />
        <PricingSection />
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
