import type { LandingPlan } from '@/lib/landing-plans'
import { buildLandingJsonLd } from '@/lib/landing-seo'

type LandingStructuredDataProps = {
  canonicalPath?: string
  plans?: LandingPlan[]
}

export function LandingStructuredData({
  canonicalPath = '/',
  plans,
}: LandingStructuredDataProps) {
  const schemas = buildLandingJsonLd(canonicalPath, plans)

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={`landing-schema-${index}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
    </>
  )
}
