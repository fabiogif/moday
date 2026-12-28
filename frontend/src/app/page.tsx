import { LandingPageContent } from '@/app/landing/landing-page-content'
import { LandingStructuredData } from '@/components/landing-structured-data'
import { getLandingPlans } from '@/lib/landing-plans'
import { buildLandingMetadata } from '@/lib/landing-seo'

export const metadata = buildLandingMetadata('/')

/** Regera a página a cada hora para os preços do HTML acompanharem os planos cadastrados. */
export const revalidate = 3600

export default async function HomePage() {
  const plans = await getLandingPlans()

  return (
    <>
      <LandingStructuredData canonicalPath="/" plans={plans} />
      <LandingPageContent plans={plans} />
    </>
  )
}
